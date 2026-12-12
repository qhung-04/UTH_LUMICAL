import { prisma } from "@/lib/prisma";
import { PostManager } from "@/components/admin/PostManager";

export default async function AdminPostsPage() {
  const posts = await prisma.post.findMany({
    orderBy: { updatedAt: "desc" },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });

  return (
    <div className="p-6 md:p-10">
      <PostManager
        posts={posts.map((post) => ({
          id: post.id,
          slug: post.slug,
          title: post.title,
          excerpt: post.excerpt,
          category: post.category,
          coverUrl: post.coverUrl,
          content: post.content,
          readMinutes: post.readMinutes,
          seoTitle: post.seoTitle,
          seoDescription: post.seoDescription,
          isPublished: post.isPublished,
          publishedAt: post.publishedAt ? post.publishedAt.toISOString() : null,
          updatedAt: post.updatedAt.toISOString(),
          images: post.images.map((image) => ({
            id: image.id,
            url: image.url,
            alt: image.alt,
            sortOrder: image.sortOrder,
          })),
        }))}
      />
    </div>
  );
}
