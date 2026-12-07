import { getPublishedContent } from "./cms-store";
import { dispatchNotificationEmail, sendDirectEmail } from "./email-and-spam";
import {
  getCateringOrderById,
  updateCateringOrderStatus,
} from "./orders-store";
import type { CateringOrder } from "./types";

function formatOrderLines(order: CateringOrder): string {
  return order.items
    .map(
      (i) =>
        `- ${i.quantity}x ${i.name} (${i.optionLabel}) — $${i.lineTotal.toFixed(
          2
        )}${i.specialRequest ? ` [Note: ${i.specialRequest}]` : ""}`
    )
    .join("\n");
}

export async function finalizePaidCateringOrder(params: {
  orderId: string;
  paymentIntentId?: string;
  receiptUrl?: string;
}): Promise<CateringOrder | null> {
  const existing = await getCateringOrderById(params.orderId);
  if (!existing) return null;

  const nextStatus =
    existing.status === "pending_payment" || existing.status === "failed"
      ? "paid"
      : existing.status;

  let updated =
    (await updateCateringOrderStatus(existing.id, nextStatus, {
      ...(params.paymentIntentId
        ? { stripePaymentIntentId: params.paymentIntentId }
        : {}),
      ...(params.receiptUrl ? { stripeReceiptUrl: params.receiptUrl } : {}),
    })) || existing;

  if (!updated.notificationsSent && updated.status === "paid") {
    const content = await getPublishedContent();
    const loc = content.locations.find(
      (l) => l.slug === updated.locationSlug
    );
    const config = content.catering.orderConfig;

    const recipients = Array.from(
      new Set(
        [
          config?.notificationEmail1 || "",
          loc?.email || "",
          loc?.secondaryEmail || "",
          config?.notificationEmail2 || "",
        ].filter(Boolean)
      )
    );

    const isPrivateEvent = updated.orderCategory === "private_event";
    const storeAlert = await dispatchNotificationEmail({
      targetEmail: recipients,
      replyTo: updated.customerEmail,
      subject: isPrivateEvent
        ? `PAID 8th Ave Private Event ${updated.id} ($${updated.totalAmount.toFixed(
            2
          )})`
        : `PAID Catering Order ${updated.id} ($${updated.totalAmount.toFixed(
            2
          )}) — ${updated.locationName} [${updated.serviceType.toUpperCase()}]`,
      text: [
        isPrivateEvent
          ? `PAID 8TH AVE PRIVATE PARTY RESERVATION RECEIVED`
          : `PAID CATERING ORDER RECEIVED`,
        `Order ID: ${updated.id}`,
        `Store Location: ${updated.locationName}`,
        `Fulfillment: ${updated.serviceType.toUpperCase()}`,
        `Scheduled For: ${updated.scheduledFor}`,
        updated.serviceType === "delivery" && updated.deliveryAddress
          ? `Delivery Address: ${updated.deliveryAddress}${
              updated.deliveryDistanceMiles !== undefined
                ? ` (${updated.deliveryDistanceMiles.toFixed(2)} mi)`
                : ""
            }`
          : "",
        updated.deliveryInstructions
          ? `Instructions: ${updated.deliveryInstructions}`
          : "",
        ``,
        `Customer: ${updated.customerName}${
          updated.companyName ? ` (${updated.companyName})` : ""
        }`,
        `Phone: ${updated.customerPhone}`,
        `Email: ${updated.customerEmail}`,
        ``,
        `Items / Packages:`,
        formatOrderLines(updated),
        ``,
        `Subtotal: $${updated.subtotal.toFixed(2)}`,
        `NYC Sales Tax: $${updated.taxAmount.toFixed(2)}`,
        `Delivery Fee: $${updated.deliveryFee.toFixed(2)}`,
        `Tip: $${updated.tipAmount.toFixed(2)}`,
        `TOTAL PAID: $${updated.totalAmount.toFixed(2)}`,
        updated.stripePaymentIntentId
          ? `Stripe Payment Intent: ${updated.stripePaymentIntentId}`
          : "",
      ]
        .filter((line) => line !== undefined && line !== "")
        .join("\n"),
      inboxLabel: "Catering Orders",
    });

    await sendDirectEmail({
      to: [updated.customerEmail],
      replyTo: loc?.email || content.settings.generalEmail,
      subject: `Emperor Dumpling Catering Receipt — ${updated.id} (${updated.locationName})`,
      text: [
        `Thank you for your Emperor Dumpling catering order!`,
        ``,
        `Order Reference: ${updated.id}`,
        `Location: ${updated.locationName}${loc ? ` (${loc.address})` : ""}`,
        `Fulfillment: ${updated.serviceType.toUpperCase()}`,
        `Scheduled Date & Time: ${updated.scheduledFor}`,
        updated.serviceType === "delivery" && updated.deliveryAddress
          ? `Delivery Address: ${updated.deliveryAddress}`
          : "",
        ``,
        `Order Items:`,
        formatOrderLines(updated),
        ``,
        `Subtotal: $${updated.subtotal.toFixed(2)}`,
        `Sales Tax: $${updated.taxAmount.toFixed(2)}`,
        `Delivery Fee: $${updated.deliveryFee.toFixed(2)}`,
        `Tip: $${updated.tipAmount.toFixed(2)}`,
        `Total Paid: $${updated.totalAmount.toFixed(2)}`,
        ``,
        updated.stripeReceiptUrl
          ? `Stripe Payment Receipt: ${updated.stripeReceiptUrl}`
          : "",
        config?.cancellationPolicy
          ? `Cancellation Policy: ${config.cancellationPolicy}`
          : "",
        loc?.phone ? `Questions? Call ${loc.name}: ${loc.phone}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    });

    updated =
      (await updateCateringOrderStatus(updated.id, updated.status, {
        notificationsSent: true,
        notificationLog: storeAlert.emailStatusNote,
      })) || updated;
  }

  return updated;
}
