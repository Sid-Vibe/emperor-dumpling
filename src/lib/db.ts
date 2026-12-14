import { Pool } from "pg";

let sharedPool: Pool | null = null;

/**
 * Returns the configured PostgreSQL connection URL from environment variables.
 */
export function getDatabaseUrl(): string {
  return (
    process.env.POSTGRES_URL?.trim() ||
    process.env.POSTGRES_PRISMA_URL?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    ""
  );
}

/**
 * Strips sslmode query params so pg's Pool ssl config controls TLS cleanly
 * (prevents pg-connection-string verify-full from rejecting Supabase pooler certs).
 */
export function sanitizePgConnectionString(rawUrl: string): string {
  if (!rawUrl) return "";
  try {
    const parsed = new URL(rawUrl);
    parsed.searchParams.delete("sslmode");
    parsed.searchParams.delete("uselibpqcompat");
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

/**
 * Returns true when a PostgreSQL connection URL is configured.
 */
export function isPostgresConfigured(): boolean {
  return Boolean(getDatabaseUrl());
}

/**
 * Returns a shared singleton pg.Pool configured for local or managed SSL Postgres.
 */
export function getPostgresPool(): Pool {
  if (!sharedPool) {
    const rawUrl = getDatabaseUrl();
    const isLocal =
      rawUrl.includes("localhost") || rawUrl.includes("127.0.0.1");
    const connectionString = isLocal
      ? rawUrl
      : sanitizePgConnectionString(rawUrl);
    sharedPool = new Pool({
      connectionString,
      max: 5,
      connectionTimeoutMillis: 8000,
      idleTimeoutMillis: 15000,
      ssl: isLocal ? undefined : { rejectUnauthorized: false },
    });
  }
  return sharedPool;
}
