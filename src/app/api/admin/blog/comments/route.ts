import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { commentCursorFilter, decodeCommentCursor, encodeCommentCursor, parseCommentPageSize, safeCommentDisplayName } from "@/lib/blogComments";

export const runtime = "nodejs";
const STATUSES = ["PENDING", "APPROVED", "REJECTED"] as const;

function response(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

async function admin() {
  try {
    return { user: await requireAdmin(), response: null };
  } catch (error) {
    const status = error instanceof Error && error.message === "UNAUTHENTICATED" ? 401 : 403;
    return { user: null, response: response({ success: false, code: status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN" }, status) };
  }
}

export async function GET(request: Request) {
  const authorization = await admin();
  if (!authorization.user) return authorization.response;

  try {
    const url = new URL(request.url);
    const status = url.searchParams.get("status") ?? "PENDING";
    const pageSize = parseCommentPageSize(url.searchParams.get("limit"));
    const cursor = decodeCommentCursor(url.searchParams.get("cursor"));
    if (!STATUSES.includes(status as (typeof STATUSES)[number]) || pageSize === null || cursor === false) {
      return response({ success: false, code: "INVALID_QUERY" }, 400);
    }

    const rows = await prisma.blogComment.findMany({
      where: { status, ...(cursor ? commentCursorFilter(cursor) : {}) },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: pageSize + 1,
      select: {
        id: true,
        body: true,
        status: true,
        moderationNote: true,
        moderatedBy: true,
        moderatedAt: true,
        createdAt: true,
        user: { select: { name: true, email: true } },
        post: { select: { title: true, slug: true } },
      },
    });
    const hasMore = rows.length > pageSize;
    const comments = rows.slice(0, pageSize);
    const last = comments.at(-1);

    return response({
      success: true,
      data: {
        comments: comments.map((comment) => ({
          id: comment.id,
          body: comment.body,
          status: comment.status,
          moderationNote: comment.moderationNote,
          moderatedBy: comment.moderatedBy,
          moderatedAt: comment.moderatedAt?.toISOString() ?? null,
          createdAt: comment.createdAt.toISOString(),
          authorName: safeCommentDisplayName(comment.user.name),
          authorEmail: comment.user.email,
          postTitle: comment.post.title,
          postSlug: comment.post.slug,
        })),
        nextCursor: hasMore && last ? encodeCommentCursor({ id: last.id, createdAt: last.createdAt }) : null,
      },
    });
  } catch {
    return response({ success: false, code: "SERVER_ERROR" }, 500);
  }
}
