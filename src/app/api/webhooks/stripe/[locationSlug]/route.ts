import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { finalizePaidCateringOrder } from "@/lib/catering-fulfillment";
import {
  getCateringOrderByPaymentIntent,
  getCateringOrderBySessionId,
  markWebhookEventProcessed,
  updateCateringOrderStatus,
} from "@/lib/orders-store";
import { getStripeClientForLocation } from "@/lib/stripe-config";

export async function POST(
  request: Request,
  context: { params: Promise<{ locationSlug: string }> }
) {
  const { locationSlug } = await context.params;
  const binding = getStripeClientForLocation(locationSlug);
  if (!binding || !binding.config.webhookSecret) {
    return NextResponse.json(
      { error: "Webhook secret not configured for this location." },
      { status: 400 }
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header." },
      { status: 400 }
    );
  }

  const rawBody = await request.text();
  let event: Stripe.Event;
  try {
    event = binding.stripe.webhooks.constructEvent(
      rawBody,
      signature,
      binding.config.webhookSecret
    );
  } catch (err) {
    console.error(`Stripe webhook signature error (${locationSlug}):`, err);
    return NextResponse.json(
      { error: "Webhook signature verification failed." },
      { status: 400 }
    );
  }

  const isFirstTime = await markWebhookEventProcessed(event.id);
  if (!isFirstTime) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  try {
    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.payment_status === "paid") {
        const orderId =
          session.metadata?.orderId ||
          (await getCateringOrderBySessionId(session.id))?.id;

        if (orderId) {
          const paymentIntentId =
            typeof session.payment_intent === "string"
              ? session.payment_intent
              : session.payment_intent?.id;

          let receiptUrl: string | undefined;
          if (paymentIntentId) {
            const pi = await binding.stripe.paymentIntents
              .retrieve(paymentIntentId, { expand: ["latest_charge"] })
              .catch(() => null);
            const charge = pi?.latest_charge as Stripe.Charge | null | undefined;
            receiptUrl = charge?.receipt_url || undefined;
          }

          await finalizePaidCateringOrder({
            orderId,
            paymentIntentId,
            receiptUrl,
          });
        }
      }
    } else if (event.type === "checkout.session.expired") {
      const session = event.data.object as Stripe.Checkout.Session;
      const existing = await getCateringOrderBySessionId(session.id);
      if (existing && existing.status === "pending_payment") {
        await updateCateringOrderStatus(existing.id, "failed");
      }
    } else if (event.type === "charge.refunded") {
      const charge = event.data.object as Stripe.Charge;
      const paymentIntentId =
        typeof charge.payment_intent === "string"
          ? charge.payment_intent
          : charge.payment_intent?.id;
      if (paymentIntentId) {
        const existing = await getCateringOrderByPaymentIntent(paymentIntentId);
        if (existing) {
          const refundedDollars =
            Math.round(((charge.amount_refunded || 0) / 100) * 100) / 100;
          const isPartial =
            refundedDollars > 0 && refundedDollars < existing.totalAmount - 0.01;
          await updateCateringOrderStatus(
            existing.id,
            isPartial ? "partially_refunded" : "refunded",
            { refundedAmount: refundedDollars || existing.totalAmount }
          );
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Stripe webhook processing error:", err);
    return NextResponse.json(
      { error: "Webhook handler failed." },
      { status: 500 }
    );
  }
}
