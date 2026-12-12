import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleError, ok } from "@/lib/api";

const PAGE_SIZE = 4;

const createSchema = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập tên của bạn").max(80, "Tên tối đa 80 ký tự"),
  role: z.string().trim().max(80, "Mô tả tối đa 80 ký tự").optional().or(z.literal("")),
  rating: z.coerce.number().int().min(1, "Chọn số sao").max(5),
  body: z.string().trim().min(10, "Đánh giá cần ít nhất 10 ký tự").max(800, "Đánh giá tối đa 800 ký tự"),
  imageUrl: z.string().trim().url("Ảnh không hợp lệ").optional().or(z.literal("")),
});

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const skip = Math.max(0, Number(url.searchParams.get("skip") ?? 0) || 0);
    const take = Math.min(12, Math.max(1, Number(url.searchParams.get("take") ?? PAGE_SIZE) || PAGE_SIZE));

    const [items, total] = await Promise.all([
      prisma.review.findMany({ where: { isVisible: true }, orderBy: { createdAt: "desc" }, skip, take }),
      prisma.review.count({ where: { isVisible: true } }),
    ]);

    return ok({ items, total, hasMore: skip + items.length < total });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = createSchema.parse(await request.json());
    const review = await prisma.review.create({
      data: {
        name: body.name,
        role: body.role || null,
        rating: body.rating,
        body: body.body,
        imageUrl: body.imageUrl || null,
      },
    });
    return ok(review, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
