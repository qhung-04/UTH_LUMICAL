import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { formatDate } from "@/lib/utils";
import { JsonLd } from "@/components/JsonLd";
import { ArticleContent } from "@/components/ArticleContent";
import { ArticleShareButton } from "@/components/ArticleShareButton";
import { ArticleLikeButton } from "@/components/ArticleLikeButton";
import { ArticleComments } from "@/components/ArticleComments";
import { articleJsonLd, breadcrumbJsonLd, SITE_URL } from "@/lib/seo";
import { parseArticleContent } from "@/lib/blogContent";
import { blogCanonicalUrl } from "@/lib/blogShareUrl";

export const dynamic = "force-dynamic";

async function loadPost(slug: string) {
  return prisma.post.findFirst({ where: { slug, isPublished: true } });
}

async function loadPostWithImages(slug: string) {
  return prisma.post.findFirst({
    where: { slug, isPublished: true },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await loadPost(slug);
  if (!post) return { title: "Không tìm thấy bài viết" };
  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  return {
    title,
    description,
    alternates: { canonical: "/blog/" + post.slug },
    openGraph: {
      type: "article",
      title,
      description,
      url: "/blog/" + post.slug,
      publishedTime: (post.publishedAt ?? post.createdAt).toISOString(),
      images: post.coverUrl ? [{ url: post.coverUrl, alt: post.title }] : undefined,
    },
  };
}

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await loadPostWithImages(slug);
  if (!post) notFound();

  const [user, related, likeCount] = await Promise.all([
    currentUser(),
    prisma.post.findMany({
      where: { isPublished: true, id: { not: post.id } },
      orderBy: { publishedAt: "desc" },
      take: 3,
    }),
    prisma.postLike.count({ where: { postId: post.id } }),
  ]);
  const viewerLiked = user
    ? Boolean(await prisma.postLike.findUnique({
        where: { postId_userId: { postId: post.id, userId: user.id } },
        select: { id: true },
      }))
    : false;
  const articleContent = parseArticleContent(post.content);
  const hasV2Content = articleContent?.version === 2;
  const canonicalUrl = blogCanonicalUrl(post.slug);
  const canonicalOrigin = new URL(SITE_URL).origin;
  return (
    <>
      <SiteHeader user={user ? { id: user.id, name: user.name, role: user.role } : null} />
      <JsonLd
        data={[
          articleJsonLd({
            title: post.title,
            description: post.seoDescription || post.excerpt,
            slug: post.slug,
            image: post.coverUrl,
            publishedAt: post.publishedAt ?? post.createdAt,
            updatedAt: post.updatedAt,
          }),
          breadcrumbJsonLd([
            { name: "Trang chủ", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: "/blog/" + post.slug },
          ]),
        ]}
      />

      <main className="bg-paper">
        <article>
          <div className="border-b border-line bg-soft">
            <div className="container-x py-8 md:py-12">
              <Link href="/blog" className="flex w-fit items-center gap-1.5 text-[13.5px] text-muted hover:text-brand">
                <ArrowLeft size={15} />
                Tất cả bài viết
              </Link>
              <span className="badge badge-brand mt-5 inline-flex">{post.category}</span>
              <h1 className="mt-4 max-w-3xl text-[28px] leading-[1.2] md:text-[40px]">{post.title}</h1>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-[13px] text-muted">
                <span className="flex items-center gap-1.5">
                  <CalendarDays size={14} />
                  {formatDate(post.publishedAt ?? post.createdAt)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock size={14} />
                  {post.readMinutes} phút đọc
                </span>
              </div>
            </div>
          </div>

          <div className="container-x py-9 md:py-12">
            <div className="mx-auto max-w-3xl">
              {post.coverUrl && (
                <img
                  src={post.coverUrl}
                  alt={post.title}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/9] w-full rounded-md border border-line object-cover"
                />
              )}

              <p className="mt-8 text-[17px] font-medium leading-relaxed text-ink">{post.excerpt}</p>

              <ArticleContent content={post.content} images={post.images} />

              {!hasV2Content && post.images.filter((image) => image.url !== post.coverUrl).length > 0 && (
                <div className="mt-8 space-y-6" aria-label="Ảnh trong bài viết">
                  {post.images
                    .filter((image) => image.url !== post.coverUrl)
                    .map((image) => (
                      <figure key={image.id}>
                        <img
                          src={image.url}
                          alt={image.alt}
                          loading="lazy"
                          decoding="async"
                          className="w-full rounded-md border border-line object-cover"
                        />
                        {image.alt && <figcaption className="mt-2 text-center text-[13px] text-muted">{image.alt}</figcaption>}
                      </figure>
                    ))}
                </div>
              )}

              <div className="card mt-10 flex flex-wrap items-center justify-between gap-4 p-6">
                <div>
                  <h2 className="text-[20px]">Bắt tay dựng bộ lịch của bạn</h2>
                  <p className="mt-1.5 text-[14px] text-muted">
                    Chọn dòng lịch, thả ảnh vào 12 tháng và xem thử bản 3D hoàn toàn miễn phí.
                  </p>
                </div>
                <Link href="/tuy-chinh" className="btn btn-brand">
                  Thiết kế lịch
                  <ArrowRight size={15} />
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <ArticleLikeButton
                  slug={post.slug}
                  initialCount={likeCount}
                  initialLiked={viewerLiked}
                  authenticated={Boolean(user)}
                />
                <ArticleShareButton title={post.title} canonicalUrl={canonicalUrl} canonicalOrigin={canonicalOrigin} />
              </div>

              <ArticleComments slug={post.slug} authenticated={Boolean(user)} />
            </div>
          </div>
        </article>

        {related.length > 0 && (
          <section className="border-t border-line bg-white">
            <div className="container-x py-10 md:py-14">
              <h2 className="text-[22px] md:text-[26px]">Bài viết liên quan</h2>
              <div className="mt-6 grid gap-5 md:grid-cols-3">
                {related.map((item) => (
                  <Link key={item.id} href={"/blog/" + item.slug} className="card card-hover overflow-hidden">
                    {item.coverUrl && (
                      <img
                        src={item.coverUrl}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[16/10] w-full object-cover"
                      />
                    )}
                    <div className="p-5">
                      <span className="badge">{item.category}</span>
                      <h3 className="mt-3 text-[16px] leading-snug text-ink">{item.title}</h3>
                      <p className="mt-2 text-[13px] text-muted">
                        {formatDate(item.publishedAt ?? item.createdAt)} · {item.readMinutes} phút đọc
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </>
  );
}
