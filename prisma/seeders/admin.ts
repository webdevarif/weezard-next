import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import type { PrismaClient } from "../../src/generated/prisma/client";
import type { SeederResult } from "./types";

/**
 * Bootstraps the initial AdminUser and credential Account from environment variables
 * when zero admins exist in the database.
 */
export async function seedInitialAdmin(prisma: PrismaClient): Promise<SeederResult> {
  const email = process.env.SEED_ADMIN_EMAIL?.trim();
  const password = process.env.SEED_ADMIN_PASSWORD;

  const hasEmail = Boolean(email);
  const hasPassword = Boolean(password);

  if (hasEmail !== hasPassword) {
    throw new Error(
      "Both SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set together."
    );
  }

  if (!email || !password) {
    return { entity: "AdminUser", inserted: 0, skipped: 0 };
  }

  if (password.length < 8) {
    throw new Error("SEED_ADMIN_PASSWORD must be at least 8 characters long.");
  }

  const existingAdminCount = await prisma.adminUser.count();
  if (existingAdminCount > 0) {
    return { entity: "AdminUser", inserted: 0, skipped: 1 };
  }

  const hashedPassword = await hashPassword(password);
  const adminId = randomUUID();

  await prisma.$transaction(async (tx) => {
    await tx.adminUser.create({
      data: {
        id: adminId,
        name: "Weezard Admin",
        email,
        emailVerified: true,
        role: "ADMIN",
      },
    });

    await tx.account.create({
      data: {
        id: randomUUID(),
        accountId: adminId,
        providerId: "credential",
        userId: adminId,
        password: hashedPassword,
      },
    });
  });

  return { entity: "AdminUser", inserted: 1, skipped: 0 };
}
