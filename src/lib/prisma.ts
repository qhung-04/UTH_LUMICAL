import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient() {
  const url = process.env.TURSO_DATABASE_URL?.trim();
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim();
  const log: ("error" | "warn")[] = process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"];

  if (url && authToken) {
    return new PrismaClient({ adapter: new PrismaLibSQL({ url, authToken }), log });
  }
  if (url || authToken || process.env.VERCEL === "1") {
    throw new Error("TURSO_DATABASE_URL and TURSO_AUTH_TOKEN are required for this deployment.");
  }

  return new PrismaClient({ log });
}

export const prisma =
  globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
