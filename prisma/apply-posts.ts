import { PrismaClient } from "@prisma/client";
import { SEO_POSTS } from "./seo-posts";

const prisma = new PrismaClient();

function readMinutes(content: string) {
  const words = content.split(/\s+/).filter(Boolean).length;
  return Math.max(3, Math.round(words / 220));
}

async function main() {
  let created = 0;
  let skipped = 0;

  for (const post of SEO_POSTS) {
    const existing = await prisma.post.findUnique({ where: { slug: post.slug } });
    if (existing) {
      skipped += 1;
      continue;
    }
    await prisma.post.create({
      data: {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        category: post.category,
        coverUrl: post.coverUrl,
        content: post.content,
        readMinutes: readMinutes(post.content),
        seoTitle: post.seoTitle,
        seoDescription: post.seoDescription,
        isPublished: true,
        publishedAt: new Date(post.publishedAt),
      },
    });
    created += 1;
  }

  const total = await prisma.post.count({ where: { isPublished: true } });
  console.log("Đã đăng " + created + " bài SEO mới, bỏ qua " + skipped + " bài đã có. Tổng bài công khai: " + total);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
