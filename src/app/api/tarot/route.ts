import { prisma } from "@/lib/prisma";
import { handleError, ok } from "@/lib/api";

function hashSeed(input: string) {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash;
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const token = url.searchParams.get("token") ?? "";
    const day = url.searchParams.get("day") ?? new Date().toISOString().slice(0, 10);
    const total = await prisma.tarotCard.count();
    if (total === 0) return ok(null);

    const skip = token ? hashSeed(token + "|" + day) % total : Math.floor(Math.random() * total);
    const card = await prisma.tarotCard.findFirst({ skip, orderBy: { sortOrder: "asc" } });
    return ok(card ? { ...card, day } : null);
  } catch (error) {
    return handleError(error);
  }
}
