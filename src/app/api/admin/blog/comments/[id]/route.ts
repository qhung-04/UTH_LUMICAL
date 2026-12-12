import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isSameOriginRequest, readCommentJson } from "@/lib/blogComments";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ id: string }> };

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

const actionSchema = z.object({
  action: z.enum(["APPROVE", "REJECT"]),
  moderationNote: z.string().trim().max(500).optional(),
}).strict();

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!isSameOriginRequest(request)) return response({ success: false, code: "ORIGIN_INVALID" }, 403);
  const authorization = await admin();
  if (!authorization.user) return authorization.response;

  const parsed = await readCommentJson(request);
  if (!parsed.ok) return response({ success: false, code: "INVALID_REQUEST" }, parsed.status);
  const input = actionSchema.safeParse(parsed.value);
  if (!input.success) return response({ success: false, code: "INVALID_ACTION" }, 422);

  try {
    const { id } = await params;
    if (!id || id.length > 128) return response({ success: false, code: "COMMENT_NOT_FOUND" }, 404);
    const updated = await prisma.blogComment.updateMany({
      where: { id },
      data: {
        status: input.data.action === "APPROVE" ? "APPROVED" : "REJECTED",
        moderationNote: input.data.moderationNote || null,
        moderatedBy: authorization.user.id,
        moderatedAt: new Date(),
      },
    });
    if (updated.count !== 1) return response({ success: false, code: "COMMENT_NOT_FOUND" }, 404);
    return response({ success: true, data: { id, status: input.data.action === "APPROVE" ? "APPROVED" : "REJECTED" } });
  } catch {
    return response({ success: false, code: "SERVER_ERROR" }, 500);
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  if (!isSameOriginRequest(request)) return response({ success: false, code: "ORIGIN_INVALID" }, 403);
  const authorization = await admin();
  if (!authorization.user) return authorization.response;

  try {
    const { id } = await params;
    if (!id || id.length > 128) return response({ success: false, code: "COMMENT_NOT_FOUND" }, 404);
    const deleted = await prisma.blogComment.deleteMany({ where: { id } });
    if (deleted.count !== 1) return response({ success: false, code: "COMMENT_NOT_FOUND" }, 404);
    return response({ success: true, data: { id, deleted: true } });
  } catch {
    return response({ success: false, code: "SERVER_ERROR" }, 500);
  }
}
