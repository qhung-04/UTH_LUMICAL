import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock, FileText, Gift, Mail, ScanLine, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { NewsletterForm } from "@/components/NewsletterForm";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Blog quà tặng kỷ niệm và lịch AR",
  alternates: { canonical: "/blog" },
  description:
    "Blog LumiCal chia sẻ ý tưởng quà tặng kỷ niệm, cách làm lịch để bàn in ảnh gia đình và hướng dẫn quét lịch AR bằng ứng dụng Artivive.",
};

export const dynamic = "force-dynamic";

const HIGHLIGHTS = [
  { icon: ScanLine, label: "Mẹo quét AR" },
  { icon: Gift, label: "Ý tưởng quà tặng" },
  { icon: CalendarDays, label: "Ngày kỷ niệm" },
];

const FALLBACK_COVER =
  "https://res.cloudinary.com/daytrfyrg/video/upload/so_3,c_fill,ar_16:10,w_800,g_auto,q_auto,f_jpg/postcraft/site/hero-family.jpg";

export default async function BlogPage() {
  const [user, posts] = await Promise.all([
    currentUser(),
    prisma.post.findMany({ where: { isPublished: true }, orderBy: { publishedAt: "desc" } }),
  ]);
  const [featured, ...rest] = posts;

  return (
    <>
      <SiteHeader user={user ? { id: user.id, name: user.name, role: user.role } : null} />

      <main className="bg-paper">
        <section className="border-b border-line bg-soft">
          <div className="container-x py-14 md:py-20">
            <div className="mx-auto max-w-3xl text-center">
              <span className="eyebrow inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-brand" aria-hidden="true" />
                Câu chuyện LumiCal
              </span>
              <h1 className="mt-4 text-ink">
                Cẩm nang lịch tương tác và <span className="font-script text-brand">quà tặng kỷ niệm</span>
              </h1>
              <p className="mt-5 text-base text-body md:text-lg">
                Nơi chia sẻ mẹo tặng quà, hướng dẫn quét thực tế tăng cường và những câu chuyện khách hàng đã biến một
                cuốn lịch thường thành kỷ vật lưu giữ cả năm.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                {HIGHLIGHTS.map((item) => (
                  <span key={item.label} className="badge inline-flex items-center gap-1.5">
                    <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {posts.length === 0 ? (
          <section className="border-b border-line bg-white">
            <div className="container-x py-16 md:py-24">
              <div className="card mx-auto max-w-xl p-10 text-center" data-testid="blog-empty">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-soft text-muted">
                  <FileText className="h-7 w-7" aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-ink">Chưa có bài viết nào</h2>
                <p className="mx-auto mt-3 max-w-md text-body">
                  Đội ngũ LumiCal đang chuẩn bị những bài viết đầu tiên. Đăng ký bản tin bên dưới để nhận bài mới ngay
                  khi đăng.
                </p>
              </div>
            </div>
          </section>
        ) : (
          <>
            <section className="border-b border-line">
              <div className="container-x py-12 md:py-16">
                <span className="eyebrow">Bài viết nổi bật</span>
                <Link
                  href={"/blog/" + featured.slug}
                  className="card card-hover mt-5 block overflow-hidden"
                  aria-label="Đọc tiếp"
                >
                  <article>
                  <div className="grid gap-0 md:grid-cols-2">
                    <div className="relative aspect-[16/10] w-full overflow-hidden md:aspect-auto">
                      <img
                        src={featured.coverUrl ?? FALLBACK_COVER}
                        alt={featured.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col justify-center p-6 md:p-9">
                      <span className="badge badge-brand w-fit">{featured.category}</span>
                      <h2 className="mt-4 text-ink">{featured.title}</h2>
                      <p className="mt-4 text-body">{featured.excerpt}</p>
                      <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="h-4 w-4" aria-hidden="true" />
                          {formatDate(featured.publishedAt ?? featured.createdAt)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-4 w-4" aria-hidden="true" />
                          {featured.readMinutes} phút đọc
                        </span>
                      </div>
                      <span className="btn btn-brand mt-7 w-fit">
                        Đọc tiếp
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                  </article>
                </Link>
              </div>
            </section>

            {rest.length > 0 && (
              <section className="border-b border-line bg-white">
                <div className="container-x py-12 md:py-16">
                  <div>
                    <span className="eyebrow">Bài viết mới nhất</span>
                    <h2 className="mt-3 text-ink">Đọc thêm từ LumiCal</h2>
                  </div>

                  <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {rest.map((post) => (
                      <Link
                        key={post.id}
                        href={"/blog/" + post.slug}
                        className="card card-hover block overflow-hidden"
                        aria-label="Đọc tiếp"
                      >
                        <article className="flex flex-col">
                        <div className="relative aspect-[16/10] w-full overflow-hidden">
                          <img
                            src={post.coverUrl ?? FALLBACK_COVER}
                            alt={post.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                          <span className="badge badge-brand absolute left-3 top-3">{post.category}</span>
                        </div>
                        <div className="flex flex-1 flex-col p-5">
                          <h3 className="text-base font-semibold leading-snug text-ink">{post.title}</h3>
                          <p className="mt-3 flex-1 text-sm text-body">{post.excerpt}</p>
                          <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-xs text-muted">
                            <span className="inline-flex items-center gap-1.5">
                              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                              {formatDate(post.publishedAt ?? post.createdAt)}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              {post.readMinutes} phút đọc
                            </span>
                          </div>
                          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-dark">
                            Đọc tiếp
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </span>
                        </div>
                        </article>
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        <section className="border-b border-line bg-soft">
          <div className="container-x py-14 md:py-18">
            <div className="card mx-auto max-w-3xl p-8 text-center md:p-10">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand">
                <Mail className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-ink">Nhận bản tin LumiCal</h2>
              <p className="mx-auto mt-3 max-w-xl text-body">
                Mỗi tháng một email gọn gàng: ý tưởng quà tặng, mẫu lịch mới và mẹo dùng thực tế tăng cường. Không thư
                rác, có thể hủy bất cứ lúc nào.
              </p>
              <NewsletterForm />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
