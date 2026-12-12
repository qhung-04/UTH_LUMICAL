import type { Prisma } from "@prisma/client";
export { isSameOriginRequest } from "./blogOrigin";

export const BLOG_COMMENT_MAX_LENGTH = 1_000;
export const BLOG_COMMENT_MAX_BODY_BYTES = 4_096;
export const BLOG_COMMENT_PAGE_SIZE = 20;
export const BLOG_COMMENT_MAX_PAGE_SIZE = 50;
export const BLOG_COMMENT_COOLDOWN_MS = 30_000;
export const BLOG_COMMENT_DAILY_LIMIT = 10;
export const BLOG_COMMENT_DAY_MS = 24 * 60 * 60 * 1_000;

export type CommentCursor = { createdAt: Date; id: string };

export async function readCommentJson(request: Request): Promise<
  | { ok: true; value: unknown }
  | { ok: false; status: 400 | 413 | 415 }
> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!/^application\/json(?:\s*;|$)/i.test(contentType)) return { ok: false, status: 415 };

  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength)) return { ok: false, status: 400 };
    if (Number(contentLength) > BLOG_COMMENT_MAX_BODY_BYTES) return { ok: false, status: 413 };
  }

  if (!request.body) return { ok: false, status: 400 };
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > BLOG_COMMENT_MAX_BODY_BYTES) {
        await reader.cancel();
        return { ok: false, status: 413 };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, status: 400 };
  } finally {
    reader.releaseLock();
  }

  try {
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return { ok: true, value: JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as unknown };
  } catch {
    return { ok: false, status: 400 };
  }
}

export function normalizeCommentBody(value: string) {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\t\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, " ")
    .trim();
}

export function parseCommentPageSize(value: string | null) {
  if (value === null) return BLOG_COMMENT_PAGE_SIZE;
  if (!/^\d+$/.test(value)) return null;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1) return null;
  return Math.min(parsed, BLOG_COMMENT_MAX_PAGE_SIZE);
}

export function encodeCommentCursor(cursor: CommentCursor) {
  return Buffer.from(JSON.stringify({ createdAt: cursor.createdAt.toISOString(), id: cursor.id }), "utf8").toString("base64url");
}

export function decodeCommentCursor(value: string | null): CommentCursor | null | false {
  if (value === null) return null;
  if (value.length < 8 || value.length > 512 || !/^[A-Za-z0-9_-]+$/.test(value)) return false;
  try {
    const parsed: unknown = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return false;
    const record = parsed as Record<string, unknown>;
    if (Object.keys(record).sort().join(",") !== "createdAt,id") return false;
    if (typeof record.createdAt !== "string" || typeof record.id !== "string" || !record.id || record.id.length > 128) return false;
    const createdAt = new Date(record.createdAt);
    if (!Number.isFinite(createdAt.getTime()) || createdAt.toISOString() !== record.createdAt) return false;
    return { createdAt, id: record.id };
  } catch {
    return false;
  }
}

export function commentCursorFilter(cursor: CommentCursor): Prisma.BlogCommentWhereInput {
  return {
    OR: [
      { createdAt: { lt: cursor.createdAt } },
      { createdAt: cursor.createdAt, id: { lt: cursor.id } },
    ],
  };
}

export function safeCommentDisplayName(value: string | null | undefined) {
  const name = (value ?? "").normalize("NFC").replace(/[\u0000-\u001F\u007F-\u009F]/g, " ").trim().slice(0, 80);
  return name || "Người dùng LumiCal";
}
