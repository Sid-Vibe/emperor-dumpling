import { Pool } from "pg";

let sharedPool: Pool | null = null;

/**
 * Returns the configured PostgreSQL connection URL from environment variables.
 */
export function getDatabaseUrl(): string {
  return (
    process.env.POSTGRES_URL?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    ""
  );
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
    const connectionString = getDatabaseUrl();
    sharedPool = new Pool({
      connectionString,
      max: 5,
      connectionTimeoutMillis: 4000,
      idleTimeoutMillis: 15000,
      ssl:
        connectionString.includes("localhost") ||
        connectionString.includes("127.0.0.1")
          ? undefined
          : { rejectUnauthorized: false },
    });
  }
  return sharedPool;
}
