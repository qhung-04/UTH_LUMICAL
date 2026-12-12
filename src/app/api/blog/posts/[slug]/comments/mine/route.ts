import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { commentCursorFilter, decodeCommentCursor, encodeCommentCursor, parseCommentPageSize } from "@/lib/blogComments";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ slug: string }> };

function response(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET(request: Request, { params }: RouteContext) {
  let user;
  try {
    user = await requireUser();
  } catch {
    return response({ success: false, code: "UNAUTHENTICATED" }, 401);
  }

  try {
    const { slug } = await params;
    const post = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
      ? await prisma.post.findFirst({ where: { slug, isPublished: true }, select: { id: true } })
      : null;
    if (!post) return response({ success: false, code: "POST_NOT_FOUND" }, 404);

    const url = new URL(request.url);
    const pageSize = parseCommentPageSize(url.searchParams.get("limit"));
    const cursor = decodeCommentCursor(url.searchParams.get("cursor"));
    if (pageSize === null || cursor === false) return response({ success: false, code: "INVALID_PAGINATION" }, 400);

    const rows = await prisma.blogComment.findMany({
      where: { postId: post.id, userId: user.id, ...(cursor ? commentCursorFilter(cursor) : {}) },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: pageSize + 1,
      select: { id: true, body: true, status: true, createdAt: true },
    });
    const hasMore = rows.length > pageSize;
    const comments = rows.slice(0, pageSize);
    const last = comments.at(-1);

    return response({
      success: true,
      data: {
        comments: comments.map((comment) => ({
          ...comment,
          status: ["PENDING", "APPROVED", "REJECTED"].includes(comment.status) ? comment.status : "PENDING",
          createdAt: comment.createdAt.toISOString(),
        })),
        nextCursor: hasMore && last ? encodeCommentCursor({ id: last.id, createdAt: last.createdAt }) : null,
      },
    });
  } catch {
    return response({ success: false, code: "SERVER_ERROR" }, 500);
  }
}
