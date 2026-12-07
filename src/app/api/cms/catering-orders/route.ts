import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { isAuthenticatedAdmin } from "@/lib/auth";
import { finalizePaidCateringOrder } from "@/lib/catering-fulfillment";
import { sendDirectEmail } from "@/lib/email-and-spam";
import {
  getCateringOrderById,
  isPostgresConfigured,
  listCateringOrders,
  updateCateringOrderStatus,
} from "@/lib/orders-store";
import {
  getAllStripeLocationStatuses,
  getStripeClientForLocation,
} from "@/lib/stripe-config";
import type { CateringOrderStatus } from "@/lib/types";

export async function GET() {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const orders = await listCateringOrders();
  return NextResponse.json({
    orders,
    postgresConfigured: isPostgresConfigured(),
    stripeLocations: getAllStripeLocationStatuses(),
  });
}

export async function PATCH(request: Request) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json()) as {
    orderId?: string;
    status?: CateringOrderStatus;
  };
  if (!body.orderId || !body.status) {
    return NextResponse.json(
      { error: "Missing orderId or status." },
      { status: 400 }
    );
  }
  const updated = await updateCateringOrderStatus(body.orderId, body.status);
  if (!updated) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, order: updated });
}

export async function POST(request: Request) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    action?: "refund" | "sync";
    orderId?: string;
    refundAmount?: number;
  };

  if (body.action === "refund" && body.orderId) {
    const order = await getCateringOrderById(body.orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    if (!order.stripePaymentIntentId) {
      return NextResponse.json(
        { error: "No Stripe payment intent found on this order." },
        { status: 400 }
      );
    }
    if (order.status === "refunded") {
      return NextResponse.json(
        { error: "This order has already been fully refunded." },
        { status: 400 }
      );
    }
    const binding = getStripeClientForLocation(order.locationSlug);
    if (!binding) {
      return NextResponse.json(
        { error: "Stripe key missing for this location." },
        { status: 400 }
      );
    }

    const alreadyRefunded = order.refundedAmount || 0;
    const remaining =
      Math.round((order.totalAmount - alreadyRefunded) * 100) / 100;
    if (remaining <= 0) {
      return NextResponse.json(
        { error: "Nothing remaining to refund." },
        { status: 400 }
      );
    }

    const requestedRefund =
      body.refundAmount !== undefined && body.refundAmount > 0
        ? Math.round(body.refundAmount * 100) / 100
        : remaining;

    if (requestedRefund <= 0 || requestedRefund > remaining + 0.01) {
      return NextResponse.json(
        {
          error: `Refund amount must be between $0.01 and $${remaining.toFixed(
            2
          )}.`,
        },
        { status: 400 }
      );
    }

    await binding.stripe.refunds.create({
      payment_intent: order.stripePaymentIntentId,
      amount: Math.round(requestedRefund * 100),
    });

    const totalRefunded =
      Math.round((alreadyRefunded + requestedRefund) * 100) / 100;
    const isFull = totalRefunded >= order.totalAmount - 0.01;
    const updated = await updateCateringOrderStatus(
      order.id,
      isFull ? "refunded" : "partially_refunded",
      { refundedAmount: totalRefunded }
    );

    await sendDirectEmail({
      to: [order.customerEmail],
      subject: `Emperor Dumpling Catering ${
        isFull ? "Refund" : "Partial Refund"
      } Confirmation — ${order.id}`,
      text: [
        `Hello ${order.customerName},`,
        ``,
        `A ${isFull ? "full" : "partial"} refund of $${requestedRefund.toFixed(
          2
        )} has been issued for your catering order ${order.id} (Original Total: $${order.totalAmount.toFixed(
          2
        )}) at ${order.locationName}.`,
        `Total refunded to date: $${totalRefunded.toFixed(2)}.`,
        `Please allow 5–10 business days for the credit to appear on your bank statement.`,
      ].join("\n"),
    });

    return NextResponse.json({ ok: true, order: updated, refundedAmount: requestedRefund });
  }

  if (body.action === "sync") {
    const orders = await listCateringOrders();
    const pending = orders.filter(
      (o) => o.status === "pending_payment" && o.stripeSessionId
    );
    let recovered = 0;

    for (const order of pending) {
      const binding = getStripeClientForLocation(order.locationSlug);
      if (!binding || !order.stripeSessionId) continue;
      const session = await binding.stripe.checkout.sessions
        .retrieve(order.stripeSessionId, {
          expand: ["payment_intent.latest_charge"],
        })
        .catch(() => null);
      if (session && session.payment_status === "paid") {
        const pi = session.payment_intent as Stripe.PaymentIntent | null;
        const charge = pi?.latest_charge as Stripe.Charge | null | undefined;
        await finalizePaidCateringOrder({
          orderId: order.id,
          paymentIntentId: pi?.id,
          receiptUrl: charge?.receipt_url || undefined,
        });
        recovered++;
      }
    }
    return NextResponse.json({ ok: true, recovered });
  }

  return NextResponse.json({ error: "Invalid action." }, { status: 400 });
}
