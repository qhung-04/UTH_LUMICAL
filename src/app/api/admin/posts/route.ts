import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { ARTICLE_CONTENT_MAX_LENGTH, isValidArticleContent, validateRichArticleImageAssets } from "@/lib/blogContent";
import { BLOG_IMAGE_MAX_COUNT } from "@/lib/blogUpload";
import { slugify } from "@/lib/utils";

const webImageUrl = z
  .string()
  .trim()
  .url("Ảnh không hợp lệ")
  .refine((value) => value.startsWith("https://") || value.startsWith("http://"), "Ảnh phải dùng địa chỉ web an toàn");

const imageSchema = z
  .object({
    id: z.string().trim().min(1).optional(),
    url: webImageUrl,
    alt: z.string().trim().max(180, "Mô tả ảnh tối đa 180 ký tự").default(""),
    sortOrder: z.coerce.number().int().min(0).max(BLOG_IMAGE_MAX_COUNT - 1).optional(),
  })
  .strict();

const baseShape = {
  title: z.string().trim().min(6, "Tiêu đề cần ít nhất 6 ký tự").max(160, "Tiêu đề tối đa 160 ký tự"),
  excerpt: z.string().trim().min(20, "Tóm tắt cần ít nhất 20 ký tự").max(400, "Tóm tắt tối đa 400 ký tự"),
  category: z.string().trim().min(2, "Chọn chuyên mục").max(60),
  coverUrl: webImageUrl.optional().or(z.literal("")),
  images: z.array(imageSchema).max(BLOG_IMAGE_MAX_COUNT, `Tối đa ${BLOG_IMAGE_MAX_COUNT} ảnh phụ`).optional(),
  content: z
    .string()
    .trim()
    .max(ARTICLE_CONTENT_MAX_LENGTH, "Nội dung bài viết quá dài")
    .min(50, "Nội dung cần ít nhất 50 ký tự")
    .refine(isValidArticleContent, "Cấu trúc nội dung bài viết không hợp lệ"),
  readMinutes: z.coerce.number().int().min(1).max(60).default(5),
  seoTitle: z.string().trim().max(70, "Tiêu đề SEO tối đa 70 ký tự").optional().or(z.literal("")),
  seoDescription: z.string().trim().max(160, "Mô tả SEO tối đa 160 ký tự").optional().or(z.literal("")),
  isPublished: z.boolean().default(false),
};

function validateImages(
  value: { coverUrl?: string | null; images?: Array<{ url: string }> },
  context: z.RefinementCtx,
) {
  const urls = value.images?.map((image) => image.url) ?? [];
  if (new Set(urls).size !== urls.length) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["images"], message: "Danh sách ảnh phụ bị trùng" });
  }
  if (value.coverUrl && urls.includes(value.coverUrl)) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["images"],
      message: "Ảnh bìa không được lặp lại trong danh sách ảnh phụ",
    });
  }
}

const createSchema = z
  .object({ ...baseShape, slug: z.string().trim().optional().or(z.literal("")) })
  .strict()
  .superRefine(validateImages);
const updateSchema = z
  .object({
    id: z.string().min(1),
    slug: z.string().trim().optional().or(z.literal("")),
    title: baseShape.title.optional(),
    excerpt: baseShape.excerpt.optional(),
    category: baseShape.category.optional(),
    coverUrl: baseShape.coverUrl,
    images: baseShape.images,
    content: baseShape.content.optional(),
    readMinutes: z.coerce.number().int().min(1).max(60).optional(),
    seoTitle: baseShape.seoTitle,
    seoDescription: baseShape.seoDescription,
    isPublished: z.boolean().optional(),
  })
  .strict()
  .superRefine(validateImages);
const deleteSchema = z.object({ id: z.string().min(1) }).strict();

async function uniqueSlug(base: string, ignoreId?: string) {
  const root = slugify(base) || "bai-viet";
  let candidate = root;
  let counter = 2;
  while (true) {
    const existing = await prisma.post.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === ignoreId) return candidate;
    candidate = root + "-" + counter;
    counter += 1;
  }
}

function imageRows(images: Array<{ url: string; alt: string }> | undefined) {
  return (images ?? []).map((image, sortOrder) => ({ url: image.url, alt: image.alt, sortOrder }));
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = createSchema.parse(await request.json());
    const references = validateRichArticleImageAssets(body.content, body.images ?? [], body.coverUrl || null);
    if (!references.ok) return fail(references.message, 422);
    const slug = await uniqueSlug(body.slug || body.title);
    const post = await prisma.post.create({
      data: {
        slug,
        title: body.title,
        excerpt: body.excerpt,
        category: body.category,
        coverUrl: body.coverUrl || null,
        content: body.content,
        readMinutes: body.readMinutes,
        seoTitle: body.seoTitle || null,
        seoDescription: body.seoDescription || null,
        isPublished: body.isPublished,
        publishedAt: body.isPublished ? new Date() : null,
        images: { create: imageRows(body.images) },
      },
      include: { images: { orderBy: { sortOrder: "asc" } } },
    });
    return ok(post, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const body = updateSchema.parse(await request.json());
    const existing = await prisma.post.findUnique({ where: { id: body.id }, include: { images: true } });
    if (!existing) return fail("Không tìm thấy bài viết", 404);

    const references = validateRichArticleImageAssets(
      body.content ?? existing.content,
      body.images ?? existing.images,
      body.coverUrl === undefined ? existing.coverUrl : body.coverUrl || null,
    );
    if (!references.ok) return fail(references.message, 422);

    const slug = body.slug ? await uniqueSlug(body.slug, existing.id) : existing.slug;
    const isPublished = body.isPublished ?? existing.isPublished;

    const post = await prisma.$transaction(async (transaction) => {
      await transaction.post.update({
        where: { id: body.id },
        data: {
          slug,
          title: body.title ?? existing.title,
          excerpt: body.excerpt ?? existing.excerpt,
          category: body.category ?? existing.category,
          coverUrl: body.coverUrl === undefined ? existing.coverUrl : body.coverUrl || null,
          content: body.content ?? existing.content,
          readMinutes: body.readMinutes ?? existing.readMinutes,
          seoTitle: body.seoTitle === undefined ? existing.seoTitle : body.seoTitle || null,
          seoDescription: body.seoDescription === undefined ? existing.seoDescription : body.seoDescription || null,
          isPublished,
          publishedAt: isPublished ? existing.publishedAt ?? new Date() : null,
        },
      });

      if (body.images !== undefined) {
        await transaction.postImage.deleteMany({ where: { postId: body.id } });
        const rows = imageRows(body.images);
        if (rows.length > 0) {
          await transaction.postImage.createMany({
            data: rows.map((image) => ({ ...image, postId: body.id })),
          });
        }
      }

      return transaction.post.findUniqueOrThrow({
        where: { id: body.id },
        include: { images: { orderBy: { sortOrder: "asc" } } },
      });
    });
    return ok(post);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdmin();
    const body = deleteSchema.parse(await request.json());
    await prisma.post.delete({ where: { id: body.id } });
    return ok({ id: body.id });
  } catch (error) {
    return handleError(error);
  }
}
