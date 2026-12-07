import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { Pool } from "pg";
import type { CateringOrder, CateringOrderStatus } from "./types";

let pool: Pool | null = null;
let schemaReady = false;

export function getDatabaseUrl(): string {
  return (
    process.env.POSTGRES_URL?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    ""
  );
}

export function isPostgresConfigured(): boolean {
  return Boolean(getDatabaseUrl());
}

function getPool(): Pool {
  if (!pool) {
    const connectionString = getDatabaseUrl();
    pool = new Pool({
      connectionString,
      ssl:
        connectionString.includes("localhost") ||
        connectionString.includes("127.0.0.1")
          ? undefined
          : { rejectUnauthorized: false },
    });
  }
  return pool;
}

async function ensurePostgresSchema(): Promise<void> {
  if (schemaReady) return;
  const db = getPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS catering_orders (
      id TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL,
      location_slug TEXT NOT NULL,
      status TEXT NOT NULL,
      stripe_session_id TEXT UNIQUE,
      stripe_payment_intent_id TEXT,
      data JSONB NOT NULL
    );
  `);
  await db.query(`
    CREATE TABLE IF NOT EXISTS stripe_webhook_events (
      event_id TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  schemaReady = true;
}

function getFallbackOrdersPath(): string {
  const dir = process.env.DATA_DIR
    ? path.resolve(process.env.DATA_DIR)
    : process.env.VERCEL === "1"
    ? path.join("/tmp", "emperor-dumpling-data")
    : path.join(process.cwd(), "data");
  return path.join(dir, "catering-orders.json");
}

async function readFallbackOrders(): Promise<CateringOrder[]> {
  try {
    const raw = await fs.readFile(getFallbackOrdersPath(), "utf8");
    const parsed = JSON.parse(raw) as CateringOrder[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeFallbackOrders(orders: CateringOrder[]): Promise<void> {
  const filePath = getFallbackOrdersPath();
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(orders, null, 2), "utf8");
  await fs.rename(tmpPath, filePath);
}

export async function createOrSaveCateringOrder(
  order: CateringOrder
): Promise<CateringOrder> {
  if (isPostgresConfigured()) {
    await ensurePostgresSchema();
    const db = getPool();
    await db.query(
      `
      INSERT INTO catering_orders (
        id, created_at, updated_at, location_slug, status,
        stripe_session_id, stripe_payment_intent_id, data
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)
      ON CONFLICT (id) DO UPDATE SET
        updated_at = EXCLUDED.updated_at,
        status = EXCLUDED.status,
        stripe_session_id = EXCLUDED.stripe_session_id,
        stripe_payment_intent_id = EXCLUDED.stripe_payment_intent_id,
        data = EXCLUDED.data
      `,
      [
        order.id,
        order.createdAt,
        order.updatedAt,
        order.locationSlug,
        order.status,
        order.stripeSessionId || null,
        order.stripePaymentIntentId || null,
        JSON.stringify(order),
      ]
    );
    return order;
  }

  const all = await readFallbackOrders();
  const idx = all.findIndex((o) => o.id === order.id);
  if (idx >= 0) {
    all[idx] = order;
  } else {
    all.unshift(order);
  }
  await writeFallbackOrders(all.slice(0, 1000));
  return order;
}

export async function getCateringOrderById(
  id: string
): Promise<CateringOrder | null> {
  if (isPostgresConfigured()) {
    await ensurePostgresSchema();
    const db = getPool();
    const res = await db.query<{ data: CateringOrder }>(
      `SELECT data FROM catering_orders WHERE id = $1 LIMIT 1`,
      [id]
    );
    return res.rows[0]?.data || null;
  }
  const all = await readFallbackOrders();
  return all.find((o) => o.id === id) || null;
}

export async function getCateringOrderBySessionId(
  sessionId: string
): Promise<CateringOrder | null> {
  if (isPostgresConfigured()) {
    await ensurePostgresSchema();
    const db = getPool();
    const res = await db.query<{ data: CateringOrder }>(
      `SELECT data FROM catering_orders WHERE stripe_session_id = $1 LIMIT 1`,
      [sessionId]
    );
    return res.rows[0]?.data || null;
  }
  const all = await readFallbackOrders();
  return all.find((o) => o.stripeSessionId === sessionId) || null;
}

export async function getCateringOrderByPaymentIntent(
  paymentIntentId: string
): Promise<CateringOrder | null> {
  if (isPostgresConfigured()) {
    await ensurePostgresSchema();
    const db = getPool();
    const res = await db.query<{ data: CateringOrder }>(
      `SELECT data FROM catering_orders WHERE stripe_payment_intent_id = $1 LIMIT 1`,
      [paymentIntentId]
    );
    return res.rows[0]?.data || null;
  }
  const all = await readFallbackOrders();
  return all.find((o) => o.stripePaymentIntentId === paymentIntentId) || null;
}

export async function listCateringOrders(
  limit = 200
): Promise<CateringOrder[]> {
  if (isPostgresConfigured()) {
    await ensurePostgresSchema();
    const db = getPool();
    const res = await db.query<{ data: CateringOrder }>(
      `SELECT data FROM catering_orders ORDER BY created_at DESC LIMIT $1`,
      [limit]
    );
    return res.rows.map((r) => r.data);
  }
  const all = await readFallbackOrders();
  return all
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export async function markWebhookEventProcessed(
  eventId: string
): Promise<boolean> {
  if (isPostgresConfigured()) {
    await ensurePostgresSchema();
    const db = getPool();
    const res = await db.query(
      `INSERT INTO stripe_webhook_events (event_id) VALUES ($1) ON CONFLICT (event_id) DO NOTHING`,
      [eventId]
    );
    return (res.rowCount ?? 0) > 0;
  }
  return true;
}

export async function updateCateringOrderStatus(
  id: string,
  status: CateringOrderStatus,
  patch: Partial<CateringOrder> = {}
): Promise<CateringOrder | null> {
  const existing = await getCateringOrderById(id);
  if (!existing) return null;
  const updated: CateringOrder = {
    ...existing,
    ...patch,
    status,
    updatedAt: new Date().toISOString(),
  };
  await createOrSaveCateringOrder(updated);
  return updated;
}
