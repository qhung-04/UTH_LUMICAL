import { PrismaClient } from "@prisma/client";
import { FAMILY_CATALOG, catalogPhotoUrl } from "../src/lib/family-catalog";

const prisma = new PrismaClient();

const LINE_PRICES: Record<string, number> = {
  CARD_WOOD: 200000,
  DESK_FLIP: 175000,
  BLOC: 165000,
  WALL_POSTER: 160000,
  MINI_STAND: 120000,
};

async function main() {
  const keepIds: string[] = [];
  const problems: string[] = [];

  for (let index = 0; index < FAMILY_CATALOG.length; index += 1) {
    const entry = FAMILY_CATALOG[index];
    const template = await prisma.template.findFirst({
      where: { slug: { in: [entry.slug, ...entry.fromSlugs] } },
    });
    if (!template) {
      problems.push("Không tìm thấy mẫu cho " + entry.slug);
      continue;
    }
    if (template.productLine !== entry.productLine) {
      problems.push(template.slug + " thuộc " + template.productLine + " nhưng danh mục ghi " + entry.productLine);
      continue;
    }

    const clash = await prisma.template.findFirst({ where: { slug: entry.slug, id: { not: template.id } } });
    if (clash) {
      problems.push("Slug " + entry.slug + " đang bị mẫu khác dùng");
      continue;
    }

    const wide = template.orientation === "LANDSCAPE" || template.orientation === "SQUARE";
    const width = wide ? 1200 : 900;
    const height = wide ? 900 : 1200;

    await prisma.template.update({
      where: { id: template.id },
      data: {
        slug: entry.slug,
        name: entry.name,
        description: entry.description,
        style: entry.style,
        season: entry.season,
        badge: entry.badge,
        coverUrl: catalogPhotoUrl(entry.cover, width, height),
        galleryUrls: JSON.stringify(entry.gallery.map((photo) => catalogPhotoUrl(photo, 900, 900))),
        basePrice: LINE_PRICES[entry.productLine],
        sortOrder: index,
        isActive: true,
      },
    });
    keepIds.push(template.id);
  }

  if (problems.length > 0) {
    console.error(problems.join("\n"));
    throw new Error("Danh mục chưa áp dụng đủ, đã dừng trước khi ẩn mẫu khác");
  }

  const hidden = await prisma.template.updateMany({
    where: { id: { notIn: keepIds } },
    data: { isActive: false },
  });

  console.log("Đã áp dụng " + keepIds.length + " mẫu gia đình, ẩn " + hidden.count + " mẫu còn lại");
  for (const [line, price] of Object.entries(LINE_PRICES)) {
    const count = await prisma.template.count({ where: { productLine: line, isActive: true } });
    console.log("- " + line + ": " + count + " mẫu · " + price.toLocaleString("vi-VN") + " ₫");
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
