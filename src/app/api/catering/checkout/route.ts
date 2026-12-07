import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getPublishedContent } from "@/lib/cms-store";
import { createOrSaveCateringOrder } from "@/lib/orders-store";
import {
  getAllStripeLocationStatuses,
  getStripeClientForLocation,
} from "@/lib/stripe-config";
import type { CateringOrder, CateringOrderLineItem } from "@/lib/types";

export async function GET() {
  return NextResponse.json({
    stripeLocations: getAllStripeLocationStatuses(),
  });
}

function roundCents(n: number): number {
  return Math.round(n * 100);
}

function roundDollars(n: number): number {
  return Math.round(n * 100) / 100;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      locationSlug?: string;
      serviceType?: "pickup" | "delivery";
      scheduledFor?: string;
      deliveryAddress?: string;
      deliveryInstructions?: string;
      customerName?: string;
      companyName?: string;
      customerEmail?: string;
      customerPhone?: string;
      tipAmount?: number;
      items?: Array<{
        itemId: string;
        optionLabel?: string;
        quantity: number;
        specialRequest?: string;
      }>;
    };

    const content = await getPublishedContent();
    const config = content.catering.orderConfig;
    const menu = content.catering.cateringMenu || [];

    const locationSlug = (body.locationSlug || "").trim();
    const location = content.locations.find((l) => l.slug === locationSlug);
    if (!location) {
      return NextResponse.json(
        { error: "Please select a valid Manhattan storefront location." },
        { status: 400 }
      );
    }

    const stripeBinding = getStripeClientForLocation(location.slug);
    if (!stripeBinding) {
      return NextResponse.json(
        {
          error: `Online Stripe payment is not yet enabled for ${location.name}. Please select Times Square (8th Ave) or submit the Catering Inquiry Form below.`,
        },
        { status: 400 }
      );
    }

    const serviceType =
      body.serviceType === "delivery" ? "delivery" : "pickup";
    const customerName = (body.customerName || "").trim();
    const customerEmail = (body.customerEmail || "").trim();
    const customerPhone = (body.customerPhone || "").trim();
    const scheduledFor = (body.scheduledFor || "").trim();
    const deliveryAddress = (body.deliveryAddress || "").trim();

    if (!customerName || !customerEmail || !customerPhone || !scheduledFor) {
      return NextResponse.json(
        {
          error:
            "Please complete your name, email, phone number, and scheduled pickup/delivery time.",
        },
        { status: 400 }
      );
    }

    if (serviceType === "delivery" && !deliveryAddress) {
      return NextResponse.json(
        { error: "Please enter a Manhattan delivery street address." },
        { status: 400 }
      );
    }

    // Enforce >= 3 hours minimum lead time
    const leadTimeHours = config?.leadTimeHours ?? 3;
    const parsedTime = Date.parse(scheduledFor);
    if (Number.isNaN(parsedTime)) {
      return NextResponse.json(
        { error: "Invalid scheduled catering date and time." },
        { status: 400 }
      );
    }
    const minAllowedMs = Date.now() + leadTimeHours * 60 * 60 * 1000 - 120_000;
    if (parsedTime < minAllowedMs) {
      return NextResponse.json(
        {
          error: `Catering orders require at least ${leadTimeHours} hours advance notice. Please choose a later time.`,
        },
        { status: 400 }
      );
    }

    const requestedItems = Array.isArray(body.items) ? body.items : [];
    if (requestedItems.length === 0) {
      return NextResponse.json(
        { error: "Your catering cart is empty." },
        { status: 400 }
      );
    }

    // Strictly recompute every price from server-side published catalog
    const verifiedLines: CateringOrderLineItem[] = [];
    for (const reqItem of requestedItems) {
      const catalogItem = menu.find(
        (m) => m.id === reqItem.itemId && m.visible
      );
      const qty = Math.max(1, Math.min(50, Math.floor(Number(reqItem.quantity) || 1)));
      if (!catalogItem) {
        return NextResponse.json(
          { error: "One or more selected catering items are unavailable." },
          { status: 400 }
        );
      }

      const matchedOption =
        catalogItem.options.find((o) => o.label === reqItem.optionLabel) ||
        catalogItem.options[0] || {
          label: "Catering Tray",
          priceDelta: 0,
        };

      const unitPrice = roundDollars(
        catalogItem.basePrice + matchedOption.priceDelta
      );
      const lineTotal = roundDollars(unitPrice * qty);

      verifiedLines.push({
        itemId: catalogItem.id,
        name: catalogItem.name,
        optionLabel: matchedOption.label,
        unitPrice,
        quantity: qty,
        ...(reqItem.specialRequest?.trim()
          ? { specialRequest: reqItem.specialRequest.trim().slice(0, 300) }
          : {}),
        lineTotal,
      });
    }

    const subtotal = roundDollars(
      verifiedLines.reduce((acc, l) => acc + l.lineTotal, 0)
    );

    const minOrder = config?.minOrderAmount ?? 0;
    if (minOrder > 0 && subtotal < minOrder) {
      return NextResponse.json(
        {
          error: `Minimum catering subtotal is $${minOrder.toFixed(2)}.`,
        },
        { status: 400 }
      );
    }

    const deliveryMinOrder = config?.deliveryMinOrder ?? 0;
    if (
      serviceType === "delivery" &&
      deliveryMinOrder > 0 &&
      subtotal < deliveryMinOrder
    ) {
      return NextResponse.json(
        {
          error: `Minimum subtotal for catering delivery is $${deliveryMinOrder.toFixed(
            2
          )}.`,
        },
        { status: 400 }
      );
    }

    const deliveryFee =
      serviceType === "delivery" ? roundDollars(config?.deliveryFee ?? 30) : 0;
    const taxRate = (config?.taxRatePercent ?? 8.875) / 100;
    const taxAmount = roundDollars(subtotal * taxRate);
    const tipAmount = roundDollars(
      Math.max(0, Math.min(5000, Number(body.tipAmount) || 0))
    );
    const totalAmount = roundDollars(
      subtotal + taxAmount + deliveryFee + tipAmount
    );

    const shortCode = crypto.randomBytes(3).toString("hex").toUpperCase();
    const orderId = `ED-${location.slug === "times-square" ? "8AVE" : location.slug.slice(0, 4).toUpperCase()}-${shortCode}`;
    const nowIso = new Date().toISOString();

    const order: CateringOrder = {
      id: orderId,
      createdAt: nowIso,
      updatedAt: nowIso,
      locationSlug: location.slug,
      locationName: `${location.name} (${location.address})`,
      serviceType,
      scheduledFor,
      ...(deliveryAddress ? { deliveryAddress } : {}),
      ...(body.deliveryInstructions?.trim()
        ? { deliveryInstructions: body.deliveryInstructions.trim().slice(0, 400) }
        : {}),
      customerName,
      ...(body.companyName?.trim()
        ? { companyName: body.companyName.trim().slice(0, 120) }
        : {}),
      customerEmail,
      customerPhone,
      items: verifiedLines,
      subtotal,
      taxAmount,
      deliveryFee,
      tipAmount,
      totalAmount,
      status: "pending_payment",
      stripeAccountKey: location.slug,
      notificationsSent: false,
    };

    await createOrSaveCateringOrder(order);

    const reqUrl = new URL(request.url);
    const origin =
      process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") ||
      `${reqUrl.protocol}//${reqUrl.host}`;

    const lineItems = verifiedLines.map((line) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: `${line.name} (${line.optionLabel})`,
          ...(line.specialRequest
            ? { description: `Note: ${line.specialRequest}` }
            : {}),
        },
        unit_amount: roundCents(line.unitPrice),
      },
      quantity: line.quantity,
    }));

    if (taxAmount > 0) {
      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: {
            name: `NYC Sales Tax (${config?.taxRatePercent ?? 8.875}%)`,
          },
          unit_amount: roundCents(taxAmount),
        },
        quantity: 1,
      });
    }

    if (deliveryFee > 0) {
      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: {
            name: `Manhattan Catering Delivery Fee`,
          },
          unit_amount: roundCents(deliveryFee),
        },
        quantity: 1,
      });
    }

    if (tipAmount > 0) {
      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: {
            name: "Staff Tip / Gratuity",
          },
          unit_amount: roundCents(tipAmount),
        },
        quantity: 1,
      });
    }

    const session = await stripeBinding.stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: customerEmail,
      line_items: lineItems,
      metadata: {
        orderId: order.id,
        locationSlug: location.slug,
        serviceType,
        scheduledFor,
      },
      payment_intent_data: {
        metadata: {
          orderId: order.id,
          locationSlug: location.slug,
        },
      },
      success_url: `${origin}/catering/success?orderId=${encodeURIComponent(
        order.id
      )}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/catering?canceled=1#catering-menu`,
    });

    await createOrSaveCateringOrder({
      ...order,
      stripeSessionId: session.id,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      ok: true,
      orderId: order.id,
      checkoutUrl: session.url,
    });
  } catch (err) {
    console.error("Stripe catering checkout error:", err);
    return NextResponse.json(
      { error: "Unable to create catering checkout session." },
      { status: 500 }
    );
  }
}
