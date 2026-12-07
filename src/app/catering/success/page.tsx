import Link from "next/link";
import { ArrowLeft, CheckCircle2, ExternalLink, Receipt } from "lucide-react";
import { getActiveSiteContent } from "@/lib/content-loader";
import { finalizePaidCateringOrder } from "@/lib/catering-fulfillment";
import { getCateringOrderById } from "@/lib/orders-store";
import { getStripeClientForLocation } from "@/lib/stripe-config";
import { PublicShell } from "@/components/PublicShell";
import type Stripe from "stripe";

export const dynamic = "force-dynamic";

export default async function CateringSuccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const { content, isDraftPreview } = await getActiveSiteContent(params);
  const orderId = typeof params.orderId === "string" ? params.orderId : "";
  const sessionId =
    typeof params.session_id === "string" ? params.session_id : "";

  let order = orderId ? await getCateringOrderById(orderId) : null;
  if (
    order &&
    sessionId &&
    order.stripeSessionId === sessionId &&
    order.status === "pending_payment"
  ) {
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

  return (
    <PublicShell content={content} isDraftPreview={isDraftPreview}>
      <section className="py-16 lg:py-24">
        <div className="editorial-container max-w-2xl">
          {!order || order.stripeSessionId !== sessionId ? (
            <div className="rounded-2xl border border-[#D8CFC0] bg-white p-8 text-center">
              <h1 className="font-serif-display text-3xl font-semibold text-[#1C1917]">
                Order Confirmation Not Found
              </h1>
              <p className="mt-2 text-sm text-[#57534E]">
                If you completed payment, your email receipt will arrive
                shortly or you can contact our store directly.
              </p>
              <Link
                href="/catering"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#8B1E1E] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Catering
              </Link>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#D8CFC0] bg-white p-8 shadow-sm">
              <div className="flex items-center gap-3 border-b border-[#EFE8DC] pb-6">
                <CheckCircle2 className="h-10 w-10 shrink-0 text-[#2F6B48]" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2F6B48]">
                    {order.status === "paid" ||
                    order.status === "accepted" ||
                    order.status === "completed"
                      ? "Payment Confirmed"
                      : `Order Status: ${order.status}`}
                  </p>
                  <h1 className="mt-1 font-serif-display text-3xl font-semibold text-[#1C1917]">
                    Thank You, {order.customerName}!
                  </h1>
                </div>
              </div>

              <div className="mt-6 grid gap-4 rounded-xl border border-[#E4DBCD] bg-[#FAF7F2] p-5 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#78716C]">
                    Order Reference
                  </p>
                  <p className="mt-0.5 font-bold text-[#1C1917]">{order.id}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#78716C]">
                    Manhattan Location
                  </p>
                  <p className="mt-0.5 font-semibold text-[#1C1917]">
                    {order.locationName}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#78716C]">
                    Fulfillment
                  </p>
                  <p className="mt-0.5 font-semibold uppercase text-[#1C1917]">
                    {order.serviceType}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#78716C]">
                    Scheduled For
                  </p>
                  <p className="mt-0.5 font-semibold text-[#1C1917]">
                    {order.scheduledFor}
                  </p>
                </div>
              </div>

              <h2 className="mt-6 flex items-center gap-2 font-serif-display text-2xl font-semibold text-[#1C1917]">
                <Receipt className="h-5 w-5 text-[#8B1E1E]" />
                Itemized Receipt
              </h2>

              <ul className="mt-3 divide-y divide-[#EFE8DC] border-y border-[#EFE8DC] text-sm">
                {order.items.map((line, i) => (
                  <li
                    key={`${line.itemId}-${i}`}
                    className="flex items-start justify-between py-3"
                  >
                    <div>
                      <p className="font-semibold text-[#1C1917]">
                        {line.quantity}x {line.name}
                      </p>
                      <p className="text-xs text-[#78716C]">
                        {line.optionLabel}
                        {line.specialRequest ? ` · Note: ${line.specialRequest}` : ""}
                      </p>
                    </div>
                    <span className="font-semibold text-[#1C1917]">
                      ${line.lineTotal.toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-1.5 text-sm text-[#44403C]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>${order.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>NYC Sales Tax</span>
                  <span>${order.taxAmount.toFixed(2)}</span>
                </div>
                {order.deliveryFee > 0 && (
                  <div className="flex justify-between">
                    <span>Delivery Fee</span>
                    <span>${order.deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Tip</span>
                  <span>${order.tipAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-[#EFE8DC] pt-2 text-lg font-bold text-[#8B1E1E]">
                  <span>Total Paid</span>
                  <span>${order.totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                {order.stripeReceiptUrl && (
                  <a
                    href={order.stripeReceiptUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B1E1E] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white"
                  >
                    Official Stripe Receipt
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <Link
                  href="/catering"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#1C1917] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
                >
                  Back to Catering
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
