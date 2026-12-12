import { Prisma } from "@prisma/client";
import { z } from "zod";
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  BLOG_COMMENT_COOLDOWN_MS,
  BLOG_COMMENT_DAILY_LIMIT,
  BLOG_COMMENT_DAY_MS,
  BLOG_COMMENT_MAX_LENGTH,
  BLOG_COMMENT_MAX_PAGE_SIZE,
  commentCursorFilter,
  decodeCommentCursor,
  encodeCommentCursor,
  isSameOriginRequest,
  normalizeCommentBody,
  parseCommentPageSize,
  readCommentJson,
  safeCommentDisplayName,
} from "@/lib/blogComments";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ slug: string }> };

function response(body: Record<string, unknown>, status = 200, headers?: HeadersInit) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...Object.fromEntries(new Headers(headers)) } });
}

async function publicPost(slug: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  return prisma.post.findFirst({ where: { slug, isPublished: true }, select: { id: true } });
}

export async function GET(request: Request, { params }: RouteContext) {
  try {
    const { slug } = await params;
    const post = await publicPost(slug);
    if (!post) return response({ success: false, code: "POST_NOT_FOUND" }, 404);

    const url = new URL(request.url);
    const pageSize = parseCommentPageSize(url.searchParams.get("limit"));
    const cursor = decodeCommentCursor(url.searchParams.get("cursor"));
    if (pageSize === null || cursor === false) return response({ success: false, code: "INVALID_PAGINATION" }, 400);

    const rows = await prisma.blogComment.findMany({
      where: {
        postId: post.id,
        status: "APPROVED",
        ...(cursor ? commentCursorFilter(cursor) : {}),
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: Math.min(pageSize, BLOG_COMMENT_MAX_PAGE_SIZE) + 1,
      select: { id: true, body: true, createdAt: true, user: { select: { name: true } } },
    });
    const hasMore = rows.length > pageSize;
    const comments = rows.slice(0, pageSize);
    const last = comments.at(-1);

    return response({
      success: true,
      data: {
        comments: comments.map((comment) => ({
          id: comment.id,
          displayName: safeCommentDisplayName(comment.user.name),
          body: comment.body,
          createdAt: comment.createdAt.toISOString(),
        })),
        nextCursor: hasMore && last ? encodeCommentCursor({ id: last.id, createdAt: last.createdAt }) : null,
      },
    });
  } catch {
    return response({ success: false, code: "SERVER_ERROR" }, 500);
  }
}

const submissionSchema = z.object({ body: z.string() }).strict();

export async function POST(request: Request, { params }: RouteContext) {
  if (!isSameOriginRequest(request)) return response({ success: false, code: "ORIGIN_INVALID" }, 403);

  let user;
  try {
    user = await requireUser();
  } catch {
    return response({ success: false, code: "UNAUTHENTICATED" }, 401);
  }

  const parsed = await readCommentJson(request);
  if (!parsed.ok) return response({ success: false, code: "INVALID_REQUEST" }, parsed.status);
  const input = submissionSchema.safeParse(parsed.value);
  if (!input.success) return response({ success: false, code: "INVALID_COMMENT" }, 422);

  const body = normalizeCommentBody(input.data.body);
  if ([...body.replace(/\s/g, "")].length < 3 || body.length > BLOG_COMMENT_MAX_LENGTH) {
    return response({ success: false, code: "INVALID_COMMENT" }, 422);
  }

  try {
    const { slug } = await params;
    const post = await publicPost(slug);
    if (!post) return response({ success: false, code: "POST_NOT_FOUND" }, 404);

    const now = new Date();
    const cooldownStart = new Date(now.getTime() - BLOG_COMMENT_COOLDOWN_MS);
    const dailyStart = new Date(now.getTime() - BLOG_COMMENT_DAY_MS);
    const result = await prisma.$transaction(async (transaction) => {
      const recent = await transaction.blogComment.findFirst({
        where: { userId: user.id, createdAt: { gt: cooldownStart } },
        orderBy: { createdAt: "desc" },
        select: { createdAt: true },
      });
      if (recent) {
        return { kind: "cooldown" as const, retryAfter: Math.max(1, Math.ceil((recent.createdAt.getTime() + BLOG_COMMENT_COOLDOWN_MS - now.getTime()) / 1_000)) };
      }

      const dailyCount = await transaction.blogComment.count({ where: { userId: user.id, createdAt: { gte: dailyStart } } });
      if (dailyCount >= BLOG_COMMENT_DAILY_LIMIT) {
        const oldest = await transaction.blogComment.findFirst({
          where: { userId: user.id, createdAt: { gte: dailyStart } },
          orderBy: { createdAt: "asc" },
          select: { createdAt: true },
        });
        const retryAfter = oldest
          ? Math.max(1, Math.ceil((oldest.createdAt.getTime() + BLOG_COMMENT_DAY_MS - now.getTime()) / 1_000))
          : BLOG_COMMENT_DAY_MS / 1_000;
        return { kind: "daily" as const, retryAfter };
      }

      const comment = await transaction.blogComment.create({
        data: { postId: post.id, userId: user.id, body, status: "PENDING" },
        select: { id: true, status: true, createdAt: true },
      });
      return { kind: "created" as const, comment };
    });

    if (result.kind === "cooldown" || result.kind === "daily") {
      return response({ success: false, code: result.kind === "cooldown" ? "COMMENT_COOLDOWN" : "COMMENT_DAILY_LIMIT" }, 429, {
        "Retry-After": String(result.retryAfter),
      });
    }

    return response({
      success: true,
      data: { id: result.comment.id, status: result.comment.status, createdAt: result.comment.createdAt.toISOString() },
      message: "Bình luận của bạn đang chờ duyệt.",
    }, 201);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && (error.code === "P2034" || error.code === "P2002")) {
      return response({ success: false, code: "COMMENT_COOLDOWN" }, 429);
    }
    return response({ success: false, code: "SERVER_ERROR" }, 500);
  }
}
