import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function findBundledSqliteDb(): string | null {
  const candidates = [
    path.resolve(process.cwd(), "prisma", "dev.db"),
    path.resolve(process.cwd(), "dev.db"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

/**
 * Resolves the database URL for local development and Vercel Serverless.
 * On Vercel, `/var/task` is read-only and bundled SQLite files must be copied
 * to `/tmp` so Prisma/SQLite can open and write to the database without EROFS/P2021.
 */
function resolveDatabaseUrl(): string | undefined {
  const envUrl = process.env.DATABASE_URL?.trim();

  // Preserve external databases (e.g., PostgreSQL / Neon / Supabase) untouched.
  if (envUrl && !envUrl.startsWith("file:")) {
    return envUrl;
  }

  const bundledDb = findBundledSqliteDb();
  const isVercel = process.env.VERCEL === "1";

  if (isVercel) {
    const tmpDbPath = path.join(os.tmpdir(), "auracare-dev.db");
    if (!fs.existsSync(tmpDbPath) && bundledDb) {
      fs.copyFileSync(bundledDb, tmpDbPath);
    }
    return `file:${tmpDbPath.replace(/\\/g, "/")}`;
  }

  if (!envUrl && bundledDb) {
    return `file:${bundledDb.replace(/\\/g, "/")}`;
  }

  return envUrl || undefined;
}

const resolvedDatabaseUrl = resolveDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(resolvedDatabaseUrl
      ? { datasources: { db: { url: resolvedDatabaseUrl } } }
      : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

globalForPrisma.prisma = prisma;
