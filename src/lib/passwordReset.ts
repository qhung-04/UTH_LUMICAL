import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";

if (typeof window !== "undefined") throw new Error("SERVER_ONLY_MODULE");

export const PASSWORD_RESET_TTL_MS = 30 * 60 * 1_000;

export function hashResetToken(rawToken: string) {
  return createHash("sha256").update(rawToken).digest("hex");
}

export async function issuePasswordResetToken(userId: string, now = new Date()) {
  const rawToken = randomBytes(32).toString("base64url");
  const tokenHash = hashResetToken(rawToken);
  const expiresAt = new Date(now.getTime() + PASSWORD_RESET_TTL_MS);

  const record = await prisma.$transaction(async (transaction) => {
    await transaction.passwordResetToken.deleteMany({ where: { userId } });
    return transaction.passwordResetToken.create({
      data: { userId, tokenHash, expiresAt },
      select: { id: true },
    });
  });

  return { id: record.id, rawToken, expiresAt };
}

export async function revokePasswordResetToken(id: string) {
  await prisma.passwordResetToken.deleteMany({ where: { id } });
}

export async function consumePasswordResetToken(
  rawToken: string,
  passwordHash: string,
  now = new Date(),
) {
  const tokenHash = hashResetToken(rawToken);
  const candidate = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    select: { id: true, userId: true, expiresAt: true, usedAt: true },
  });

  if (!candidate || candidate.usedAt || candidate.expiresAt <= now) return false;

  try {
    return await prisma.$transaction(async (transaction) => {
      const claimed = await transaction.passwordResetToken.updateMany({
        where: {
          id: candidate.id,
          usedAt: null,
          expiresAt: { gt: now },
        },
        data: { usedAt: now },
      });
      if (claimed.count !== 1) throw new Error("RESET_TOKEN_ALREADY_CLAIMED");

      await transaction.user.update({
        where: { id: candidate.userId },
        data: {
          password: passwordHash,
          sessionVersion: { increment: 1 },
        },
      });
      await transaction.passwordResetToken.deleteMany({
        where: { userId: candidate.userId, id: { not: candidate.id } },
      });
      return true;
    });
  } catch {
    return false;
  }
}
