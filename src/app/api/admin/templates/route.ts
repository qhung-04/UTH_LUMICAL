import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { slugify } from "@/lib/utils";

const createSchema = z.object({
  name: z.string().trim().min(2, "Tên mẫu quá ngắn"),
  description: z.string().trim().min(10, "Mô tả cần ít nhất 10 ký tự"),
  coverUrl: z.string().trim().min(5, "Vui lòng tải ảnh bìa"),
  season: z.enum(["SPRING", "SUMMER", "AUTUMN", "WINTER", "ALL"]),
  style: z.enum(["MINIMALIST", "VINTAGE", "ANIME", "CHIBI", "NEWSPAPER", "FILM", "BOTANICAL", "LUNAR"]),
  productLine: z.enum(["CARD_WOOD", "DESK_FLIP", "WALL_POSTER", "MINI_STAND"]),
  basePrice: z.coerce.number().int().min(1000),
  accentColor: z.string().trim().default("#D5372B"),
  paperColor: z.string().trim().default("#F5F2EC"),
  badge: z.string().trim().optional().or(z.literal("")),
});

const updateSchema = z.object({
  id: z.string().min(1),
  isActive: z.boolean().optional(),
  basePrice: z.coerce.number().int().min(1000).optional(),
  badge: z.string().trim().nullable().optional(),
});

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = createSchema.parse(await request.json());

    const baseSlug = slugify(body.name);
    const existing = await prisma.template.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? baseSlug + "-" + Date.now().toString(36).slice(-4) : baseSlug;

    const count = await prisma.template.count();
    const template = await prisma.template.create({
      data: { ...body, slug, badge: body.badge || null, sortOrder: count, galleryUrls: "[]" },
    });

    return ok(template);
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const { id, ...rest } = updateSchema.parse(await request.json());
    const template = await prisma.template.update({ where: { id }, data: rest });
    return ok(template);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdmin();
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (!id) return fail("Thiếu mã mẫu lịch", 422);

    const used = await prisma.calendarProject.count({ where: { templateId: id } });
    if (used > 0) return fail("Mẫu này đang được " + used + " bộ lịch sử dụng nên không xóa được", 409);

    await prisma.template.delete({ where: { id } });
    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}
