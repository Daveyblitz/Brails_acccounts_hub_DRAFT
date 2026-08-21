import { PrismaClient } from "@prisma/client";

// Next.js hot-reloads modules in development, which would otherwise create a
// new PrismaClient (and a new connection pool) on every file save until the
// database refuses connections. Caching the instance on globalThis survives
// the reload. In production the module is only evaluated once, so the global
// is skipped.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
