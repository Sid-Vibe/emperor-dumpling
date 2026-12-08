import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "ed_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim()) {
    return process.env.SESSION_SECRET.trim();
  }
  if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim()) {
    return crypto
      .createHash("sha256")
      .update(`emperor-session:${process.env.ADMIN_PASSWORD.trim()}`)
      .digest("hex");
  }
  if (process.env.NODE_ENV !== "production") {
    return "local-dev-session-secret-change-in-production-32chars";
  }
  return crypto.randomBytes(32).toString("hex");
}

export function getExpectedAdminPassword(): {
  password: string;
  isDefaultDevPassword: boolean;
} {
  if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim()) {
    return {
      password: process.env.ADMIN_PASSWORD.trim(),
      isDefaultDevPassword: false,
    };
  }
  if (process.env.NODE_ENV === "production") {
    return {
      password: "",
      isDefaultDevPassword: false,
    };
  }
  return {
    password: "emperor-admin-local",
    isDefaultDevPassword: true,
  };
}

export function isProductionConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_PASSWORD &&
      process.env.ADMIN_PASSWORD.trim().length >= 8 &&
      process.env.SESSION_SECRET &&
      process.env.SESSION_SECRET.trim().length >= 16
  );
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(): string {
  const payload = {
    role: "admin",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = signPayload(payloadB64);
  return `${payloadB64}.${signature}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  if (process.env.NODE_ENV === "production" && !process.env.ADMIN_PASSWORD?.trim()) {
    return false;
  }
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, signature] = parts;
  const expectedSig = signPayload(payloadB64);

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as { role?: string; exp?: number };
    if (parsed.role !== "admin" || !parsed.exp) return false;
    return parsed.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export function verifyPassword(candidate: string): boolean {
  const { password } = getExpectedAdminPassword();
  if (!password) return false;
  const a = crypto.createHash("sha256").update(candidate).digest();
  const b = crypto.createHash("sha256").update(password).digest();
  return crypto.timingSafeEqual(a, b);
}

export async function isAuthenticatedAdmin(): Promise<boolean> {
  try {
    const store = await cookies();
    const token = store.get(COOKIE_NAME)?.value;
    return verifySessionToken(token);
  } catch {
    return false;
  }
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;
export const SESSION_MAX_AGE = SESSION_TTL_SECONDS;
