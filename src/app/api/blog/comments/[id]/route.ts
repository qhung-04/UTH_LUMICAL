import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isSameOriginRequest } from "@/lib/blogComments";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(request: Request, { params }: RouteContext) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ success: false, code: "ORIGIN_INVALID" }, { status: 403, headers: { "Cache-Control": "no-store" } });
  }

  let user;
  try {
    user = await requireUser();
  } catch {
    return NextResponse.json({ success: false, code: "UNAUTHENTICATED" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const { id } = await params;
    if (!id || id.length > 128) return NextResponse.json({ success: true, data: { deleted: false } }, { headers: { "Cache-Control": "no-store" } });
    const result = await prisma.blogComment.deleteMany({ where: { id, userId: user.id } });
    return NextResponse.json({ success: true, data: { deleted: result.count === 1 } }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ success: false, code: "SERVER_ERROR" }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
