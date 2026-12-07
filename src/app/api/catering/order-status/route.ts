import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { finalizePaidCateringOrder } from "@/lib/catering-fulfillment";
import { getCateringOrderById } from "@/lib/orders-store";
import { getStripeClientForLocation } from "@/lib/stripe-config";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderId = (searchParams.get("orderId") || "").trim();
  const sessionId = (searchParams.get("sessionId") || "").trim();

  if (!orderId || !sessionId) {
    return NextResponse.json(
      { error: "Missing order reference." },
      { status: 400 }
    );
  }

  let order = await getCateringOrderById(orderId);
  if (!order || order.stripeSessionId !== sessionId) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  // Fallback verification directly against Stripe if webhook is still in flight
  if (order.status === "pending_payment") {
    const binding = getStripeClientForLocation(order.locationSlug);
    if (binding) {
      const session = await binding.stripe.checkout.sessions
        .retrieve(sessionId, { expand: ["payment_intent.latest_charge"] })
        .catch(() => null);

      if (session && session.payment_status === "paid") {
        const pi = session.payment_intent as Stripe.PaymentIntent | null;
        const charge = pi?.latest_charge as Stripe.Charge | null | undefined;
        order =
          (await finalizePaidCateringOrder({
            orderId: order.id,
            paymentIntentId: pi?.id,
            receiptUrl: charge?.receipt_url || undefined,
          })) || order;
      }
    }
  }

  return NextResponse.json({
    order: {
      id: order.id,
      status: order.status,
      locationName: order.locationName,
      serviceType: order.serviceType,
      scheduledFor: order.scheduledFor,
      deliveryAddress: order.deliveryAddress,
      customerName: order.customerName,
      items: order.items,
      subtotal: order.subtotal,
      taxAmount: order.taxAmount,
      deliveryFee: order.deliveryFee,
      tipAmount: order.tipAmount,
      totalAmount: order.totalAmount,
      stripeReceiptUrl: order.stripeReceiptUrl,
    },
  });
}
