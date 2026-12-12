import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

const SESSION_COOKIE ="pc_session";
const MAX_AGE = 60 * 60 * 24 * 30;

function secretKey() {
  const configured = process.env.AUTH_SECRET?.trim();
  if (configured && (process.env.NODE_ENV !== "production" || configured.length >= 32)) {
    return new TextEncoder().encode(configured);
  }
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET_MISSING");
  return new TextEncoder().encode("postcraft-dev-secret");
}

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  sessionVersion: number;
};

export async function hashPassword(plain: string) {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hashed: string) {
  return bcrypt.compare(plain, hashed);
}

export async function createSession(user: SessionUser) {
  const token = await new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(Date.now() / 1000 + MAX_AGE)
    .sign(secretKey());

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function readSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return {
      id: String(payload.id),
      email: String(payload.email),
      name: String(payload.name),
      role: String(payload.role),
      sessionVersion:
        typeof payload.sessionVersion === "number" && Number.isSafeInteger(payload.sessionVersion)
          ? payload.sessionVersion
          : 0,
    };
  } catch {
    return null;
  }
}

export async function currentUser() {
  const session = await readSession();
  if (!session) return null;
  const user = await prisma.user.findUnique({ where: { id: session.id } });
  if (!user || user.isBlocked || user.sessionVersion !== session.sessionVersion) return null;
  return user;
}

export async function requireUser() {
  const user = await currentUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return user;
}

export async function requireAdmin() {
  const user = await currentUser();
  if (!user || user.role !== "ADMIN") throw new Error("FORBIDDEN");
  return user;
}
