import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { currentUser, requireUser } from "@/lib/auth";
import { authRateLimitKey, authRateLimitRetryAfter, authRateLimits, cleanExpiredAuthRateLimits } from "@/lib/authRateLimit";
import { isSameOriginRequest, isUniqueConstraintError, mutationBodyStatus } from "@/lib/blogLikeSecurity";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const MUTATION_LIMIT = 20;
const MUTATION_WINDOW_MS = 60_000;

type RouteContext = { params: Promise<{ slug: string }> };

function json(body: Record<string, unknown>, status = 200, headers?: HeadersInit) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...Object.fromEntries(new Headers(headers)) },
  });
}

function errorResponse(code: string, status: number, headers?: HeadersInit) {
  return json({ success: false, code }, status, headers);
}

async function publishedPostId(slug: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  const post = await prisma.post.findFirst({
    where: { slug, isPublished: true },
    select: { id: true },
  });
  return post?.id ?? null;
}

async function mutationUser() {
  try {
    return { user: await requireUser(), response: null };
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") {
      return { user: null, response: errorResponse("UNAUTHENTICATED", 401) };
    }
    return { user: null, response: errorResponse("SERVER_ERROR", 500) };
  }
}

function mutationRateLimit(userId: string) {
  cleanExpiredAuthRateLimits(authRateLimits);
  const key = authRateLimitKey("blog-like-mutation", userId);
  const retryAfter = authRateLimitRetryAfter(authRateLimits, key, MUTATION_LIMIT, MUTATION_WINDOW_MS);
  return retryAfter === null ? null : errorResponse("RATE_LIMITED", 429, { "Retry-After": String(retryAfter) });
}

async function currentLikeState(postId: string, userId?: string) {
  const [likeCount, viewerLike] = await Promise.all([
    prisma.postLike.count({ where: { postId } }),
    userId
      ? prisma.postLike.findUnique({
          where: { postId_userId: { postId, userId } },
          select: { id: true },
        })
      : Promise.resolve(null),
  ]);
  return { likeCount, liked: viewerLike !== null };
}

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { slug } = await params;
    const postId = await publishedPostId(slug);
    if (!postId) return errorResponse("POST_NOT_FOUND", 404);

    const viewer = await currentUser();
    return json({ success: true, data: await currentLikeState(postId, viewer?.id) });
  } catch {
    return errorResponse("SERVER_ERROR", 500);
  }
}

async function mutate(request: Request, context: RouteContext, liked: boolean) {
  if (!isSameOriginRequest(request)) return errorResponse("ORIGIN_INVALID", 403);
  const bodyStatus = await mutationBodyStatus(request);
  if (bodyStatus !== null) return errorResponse("BODY_NOT_ALLOWED", bodyStatus);

  const { user, response } = await mutationUser();
  if (!user) return response;

  const rateLimitResponse = mutationRateLimit(user.id);
  if (rateLimitResponse) return rateLimitResponse;

  try {
    const { slug } = await context.params;
    const postId = await publishedPostId(slug);
    if (!postId) return errorResponse("POST_NOT_FOUND", 404);

    if (liked) {
      try {
        await prisma.postLike.upsert({
          where: { postId_userId: { postId, userId: user.id } },
          create: { postId, userId: user.id },
          update: {},
          select: { id: true },
        });
      } catch (error) {
        // The unique index is authoritative if concurrent requests race.
        if (!isUniqueConstraintError(error)) throw error;
      }
    } else {
      await prisma.postLike.deleteMany({ where: { postId, userId: user.id } });
    }

    return json({ success: true, data: await currentLikeState(postId, user.id) });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return errorResponse("POST_NOT_FOUND", 404);
    }
    console.error("[blog-like] Mutation failed");
    return errorResponse("SERVER_ERROR", 500);
  }
}

export async function PUT(request: Request, context: RouteContext) {
  return mutate(request, context, true);
}

export async function DELETE(request: Request, context: RouteContext) {
  return mutate(request, context, false);
}
