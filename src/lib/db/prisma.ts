/**
 * @fileoverview Singleton Prisma 7 database client configured with @prisma/adapter-pg.
 * Preserves a single pg.Pool and PrismaClient across Next.js development hot reloads
 * so connection limits are never exhausted.
 */

import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  pgPool?: Pool;
};

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Add it to .env.local before initializing PrismaClient."
    );
  }

  // Reuse the pg.Pool in development across module reloads
  const pool =
    globalForPrisma.pgPool ??
    new Pool({
      connectionString,
    });

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.pgPool = pool;
  }

  const adapter = new PrismaPg(pool);

  return new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["warn", "error"]
        : ["error"],
  });
}

let prismaInstance: PrismaClient | undefined;

function getPrismaClient(): PrismaClient {
  if (prismaInstance) {
    return prismaInstance;
  }

  const client = globalForPrisma.prisma ?? createPrismaClient();
  prismaInstance = client;

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
  }

  return client;
}

/**
 * Shared lazy PrismaClient Proxy for Server Components, Server Actions, and Route Handlers.
 * Defers pg.Pool and PrismaClient creation until first real property/method access so
 * secretless builds (without DATABASE_URL) can safely import this module.
 */
export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(target, prop) {
    if (prop === "then" || typeof prop === "symbol") {
      return Reflect.get(target, prop);
    }

    const client = getPrismaClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
