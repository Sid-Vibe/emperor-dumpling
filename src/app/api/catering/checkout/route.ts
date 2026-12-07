import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getPublishedContent } from "@/lib/cms-store";
import { checkNycAddressRadius } from "@/lib/delivery-radius";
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
      orderCategory?: "catering" | "private_event";
      locationSlug?: string;
      serviceType?: "pickup" | "delivery" | "private_event";
      scheduledFor?: string;
      deliveryAddress?: string;
      deliveryInstructions?: string;
      customerName?: string;
      companyName?: string;
      customerEmail?: string;
      customerPhone?: string;
      tipAmount?: number;
      privatePackageId?: string;
      guestCount?: string;
      occasion?: string;
      eventNotes?: string;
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

    const isPrivateEvent = body.orderCategory === "private_event";
    const locationSlug = isPrivateEvent
      ? "times-square"
      : (body.locationSlug || "").trim();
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

    const customerName = (body.customerName || "").trim();
    const customerEmail = (body.customerEmail || "").trim();
    const customerPhone = (body.customerPhone || "").trim();
    const scheduledFor = (body.scheduledFor || "").trim();
    const deliveryAddress = (body.deliveryAddress || "").trim();

    if (!customerName || !customerEmail || !customerPhone || !scheduledFor) {
      return NextResponse.json(
        {
          error:
            "Please complete your name, email, phone number, and preferred date/time.",
        },
        { status: 400 }
      );
    }

    const serviceType: "pickup" | "delivery" | "private_event" = isPrivateEvent
      ? "private_event"
      : body.serviceType === "delivery"
      ? "delivery"
      : "pickup";

    // Enforce configured lead time (delivery defaults to 3h, pickup uses pickupLeadTimeHours if set)
    const parsedTime = Date.parse(scheduledFor);
    if (Number.isNaN(parsedTime)) {
      return NextResponse.json(
        { error: "Invalid scheduled catering date and time." },
        { status: 400 }
      );
    }

    const requiredHours =
      serviceType === "delivery"
        ? config?.leadTimeHours ?? 3
        : isPrivateEvent
        ? Math.max(3, config?.leadTimeHours ?? 3)
        : config?.pickupLeadTimeHours ?? config?.leadTimeHours ?? 2;

    const minAllowedMs = Date.now() + requiredHours * 60 * 60 * 1000 - 120_000;
    if (parsedTime < minAllowedMs) {
      return NextResponse.json(
        {
          error: `${
            serviceType === "delivery"
              ? "Delivery"
              : isPrivateEvent
              ? "Private party"
              : "Pickup"
          } requires at least ${requiredHours} hours advance notice. Please select a later time.`,
        },
        { status: 400 }
      );
    }

    let verifiedLines: CateringOrderLineItem[] = [];
    let subtotal = 0;
    let deliveryFee = 0;
    let taxAmount = 0;
    let tipAmount = 0;
    let deliveryDistanceMiles: number | undefined;

    if (isPrivateEvent) {
      const packages = config?.privateEventPackages || [];
      const pkg = packages.find((p) => p.id === body.privatePackageId);
      if (!pkg) {
        return NextResponse.json(
          { error: "Please select a valid 8th Ave Private Party package or deposit." },
          { status: 400 }
        );
      }

      const detailParts = [
        body.occasion ? `Occasion: ${body.occasion}` : "",
        body.guestCount ? `Guests: ${body.guestCount}` : "",
        body.eventNotes?.trim() || "",
      ].filter(Boolean);

      verifiedLines = [
        {
          itemId: pkg.id,
          name: pkg.name,
          optionLabel: pkg.isDeposit
            ? "Reservation Deposit (688 8th Ave 2nd Floor)"
            : "Private Party Package (688 8th Ave 2nd Floor)",
          unitPrice: roundDollars(pkg.price),
          quantity: 1,
          ...(detailParts.length > 0
            ? { specialRequest: detailParts.join(" · ").slice(0, 300) }
            : {}),
          lineTotal: roundDollars(pkg.price),
        },
      ];
      subtotal = roundDollars(pkg.price);
      const taxRate = (config?.taxRatePercent ?? 8.875) / 100;
      taxAmount = pkg.isDeposit ? 0 : roundDollars(subtotal * taxRate);
      tipAmount = 0;
    } else {
      if (serviceType === "delivery") {
        if (!deliveryAddress) {
          return NextResponse.json(
            { error: "Please enter a Manhattan delivery street address." },
            { status: 400 }
          );
        }
        const maxMiles = config?.deliveryRadiusMiles ?? 5;
        const radiusCheck = await checkNycAddressRadius({
          address: deliveryAddress,
          storeLat: location.coordinates.lat,
          storeLng: location.coordinates.lng,
          maxMiles,
        });
        if (radiusCheck.distanceMiles !== null) {
          deliveryDistanceMiles = radiusCheck.distanceMiles;
        }
        if (radiusCheck.checked && !radiusCheck.withinRadius) {
          return NextResponse.json(
            {
              error: `That delivery address is ${radiusCheck.distanceMiles?.toFixed(
                1
              )} miles from ${location.name}, outside our ${maxMiles}-mile delivery zone. Please select Store Pickup or a closer location.`,
            },
            { status: 400 }
          );
        }
      }

      const requestedItems = Array.isArray(body.items) ? body.items : [];
      if (requestedItems.length === 0) {
        return NextResponse.json(
          { error: "Your catering cart is empty." },
          { status: 400 }
        );
      }

      for (const reqItem of requestedItems) {
        const catalogItem = menu.find(
          (m) => m.id === reqItem.itemId && m.visible
        );
        const qty = Math.max(
          1,
          Math.min(50, Math.floor(Number(reqItem.quantity) || 1))
        );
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

      subtotal = roundDollars(
        verifiedLines.reduce((acc, l) => acc + l.lineTotal, 0)
      );

      const minOrder = config?.minOrderAmount ?? 100;
      if (minOrder > 0 && subtotal < minOrder) {
        return NextResponse.json(
          {
            error: `Minimum catering order subtotal is $${minOrder.toFixed(
              2
            )}.`,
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

      if (serviceType === "delivery") {
        deliveryFee =
          config?.deliveryFeeType === "flat"
            ? roundDollars(config?.deliveryFee ?? 30)
            : roundDollars(
                subtotal * ((config?.deliveryFeePercent ?? 10) / 100)
              );
      }
      const taxRate = (config?.taxRatePercent ?? 8.875) / 100;
      taxAmount = roundDollars(subtotal * taxRate);
      tipAmount =
        config?.enableTipping === false
          ? 0
          : roundDollars(Math.max(0, Math.min(5000, Number(body.tipAmount) || 0)));
    }

    const totalAmount = roundDollars(
      subtotal + taxAmount + deliveryFee + tipAmount
    );

    const shortCode = crypto.randomBytes(3).toString("hex").toUpperCase();
    const prefix = isPrivateEvent
      ? "ED-PE"
      : location.slug === "times-square"
      ? "ED-8AVE"
      : `ED-${location.slug.slice(0, 4).toUpperCase()}`;
    const orderId = `${prefix}-${shortCode}`;
    const nowIso = new Date().toISOString();

    const order: CateringOrder = {
      id: orderId,
      createdAt: nowIso,
      updatedAt: nowIso,
      orderCategory: isPrivateEvent ? "private_event" : "catering",
      locationSlug: location.slug,
      locationName: `${location.name} (${location.address})`,
      serviceType,
      scheduledFor,
      ...(deliveryAddress ? { deliveryAddress } : {}),
      ...(deliveryDistanceMiles !== undefined
        ? { deliveryDistanceMiles }
        : {}),
      ...(body.deliveryInstructions?.trim()
        ? {
            deliveryInstructions: body.deliveryInstructions
              .trim()
              .slice(0, 400),
          }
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
            name:
              config?.deliveryFeeType === "flat"
                ? "Manhattan Catering Delivery Fee"
                : `Catering Delivery Fee (${config?.deliveryFeePercent ?? 10}%)`,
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
        orderCategory: order.orderCategory || "catering",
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
      cancel_url: isPrivateEvent
        ? `${origin}/catering?canceled=1#private-party-form`
        : `${origin}/catering?canceled=1#catering-menu`,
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
