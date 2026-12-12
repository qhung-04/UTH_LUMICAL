import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ success: true, data }, init);
}

export function fail(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ success: false, message, ...extra }, { status });
}

export function handleError(error: unknown) {
  if (error instanceof ZodError) {
    const first = error.errors[0];
    return fail(first?.message ?? "Dữ liệu không hợp lệ", 422);
  }
  if (error instanceof Error) {
    if (error.message === "UNAUTHENTICATED") return fail("Bạn cần đăng nhập để tiếp tục", 401);
    if (error.message === "FORBIDDEN") return fail("Bạn không có quyền thực hiện thao tác này", 403);
    return fail("Đã xảy ra lỗi. Vui lòng thử lại sau.", 400);
  }
  return fail("Đã xảy ra lỗi không xác định", 500);
}
