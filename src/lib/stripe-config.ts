import Stripe from "stripe";

export interface LocationStripeConfig {
  locationSlug: string;
  displayName: string;
  secretEnvName: string;
  webhookEnvName: string;
  secretKey: string;
  webhookSecret: string;
  configured: boolean;
  mode: "test" | "live" | null;
}

const LOCATION_ENV_MAP: Record<
  string,
  { displayName: string; secretEnv: string; webhookEnv: string }
> = {
  "times-square": {
    displayName: "8th Ave LLC (Times Square)",
    secretEnv: "STRIPE_SECRET_KEY_TIMES_SQUARE",
    webhookEnv: "STRIPE_WEBHOOK_SECRET_TIMES_SQUARE",
  },
  "herald-square": {
    displayName: "6th Ave LLC (Herald Square)",
    secretEnv: "STRIPE_SECRET_KEY_HERALD_SQUARE",
    webhookEnv: "STRIPE_WEBHOOK_SECRET_HERALD_SQUARE",
  },
  chelsea: {
    displayName: "7th Ave LLC (Chelsea)",
    secretEnv: "STRIPE_SECRET_KEY_CHELSEA",
    webhookEnv: "STRIPE_WEBHOOK_SECRET_CHELSEA",
  },
  "midtown-east": {
    displayName: "3rd Ave LLC (Midtown East)",
    secretEnv: "STRIPE_SECRET_KEY_MIDTOWN_EAST",
    webhookEnv: "STRIPE_WEBHOOK_SECRET_MIDTOWN_EAST",
  },
  "upper-east-side": {
    displayName: "Madison Ave LLC (Upper East Side)",
    secretEnv: "STRIPE_SECRET_KEY_UPPER_EAST_SIDE",
    webhookEnv: "STRIPE_WEBHOOK_SECRET_UPPER_EAST_SIDE",
  },
};

export function getLocationStripeConfig(
  locationSlug: string
): LocationStripeConfig | null {
  const entry = LOCATION_ENV_MAP[locationSlug];
  if (!entry) return null;

  const secretKey = process.env[entry.secretEnv]?.trim() || "";
  const webhookSecret = process.env[entry.webhookEnv]?.trim() || "";
  const configured = secretKey.startsWith("sk_");
  const mode: "test" | "live" | null = configured
    ? secretKey.startsWith("sk_live_")
      ? "live"
      : "test"
    : null;

  return {
    locationSlug,
    displayName: entry.displayName,
    secretEnvName: entry.secretEnv,
    webhookEnvName: entry.webhookEnv,
    secretKey,
    webhookSecret,
    configured,
    mode,
  };
}

export function getStripeClientForLocation(locationSlug: string): {
  stripe: Stripe;
  config: LocationStripeConfig;
} | null {
  const config = getLocationStripeConfig(locationSlug);
  if (!config || !config.configured) return null;
  const stripe = new Stripe(config.secretKey);
  return { stripe, config };
}

export function getAllStripeLocationStatuses(): Array<{
  locationSlug: string;
  displayName: string;
  configured: boolean;
  webhookConfigured: boolean;
  mode: "test" | "live" | null;
  secretEnvName: string;
  webhookEnvName: string;
}> {
  return Object.keys(LOCATION_ENV_MAP).map((slug) => {
    const cfg = getLocationStripeConfig(slug)!;
    return {
      locationSlug: cfg.locationSlug,
      displayName: cfg.displayName,
      configured: cfg.configured,
      webhookConfigured: Boolean(cfg.webhookSecret),
      mode: cfg.mode,
      secretEnvName: cfg.secretEnvName,
      webhookEnvName: cfg.webhookEnvName,
    };
  });
}
