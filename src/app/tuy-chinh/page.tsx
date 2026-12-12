import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ChevronRight, SearchX } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { TemplateFilters } from "@/components/TemplateFilters";
import { TemplateSort } from "@/components/TemplateSort";
import { TemplateProductCard } from "@/components/TemplateProductCard";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

import { STYLES, SEASONS } from "@/lib/constants";
import { scoreTemplate } from "@/lib/search";

const STYLE_LABEL = Object.fromEntries(STYLES.map((s) => [s.value, s.label]));
const SEASON_LABEL = Object.fromEntries(SEASONS.map((s) => [s.value, s.label]));

const CATALOG_METADATA: Metadata = {
  title: "Lịch để bàn in ảnh theo yêu cầu – 30 mẫu lịch AR",
  description:
    "Chọn lịch thẻ đế gỗ, lịch bàn lật, lịch bloc, lịch treo tường hoặc lịch mini in ảnh gia đình của bạn, có video AR cho 12 tháng. Giá từ 120.000đ, giao toàn quốc.",
  alternates: { canonical: "/tuy-chinh" },
};

const LINE_TABS = [
  { href: "/tuy-chinh", label: "Tất cả", match: "" },
  { href: "/tuy-chinh?line=CARD_WOOD", label: "Lịch thẻ đế gỗ", match: "CARD_WOOD" },
  { href: "/tuy-chinh?line=DESK_FLIP", label: "Lịch bàn lật", match: "DESK_FLIP" },
  { href: "/tuy-chinh?line=BLOC", label: "Lịch bloc", match: "BLOC" },
  { href: "/tuy-chinh?line=WALL_POSTER", label: "Lịch treo tường", match: "WALL_POSTER" },
  { href: "/tuy-chinh?line=MINI_STAND", label: "Lịch mini để bàn", match: "MINI_STAND" },
];

type SearchParams = {
  line?: string;
  q?: string;
  sort?: string;
  page?: string;
};

const PAGE_SIZE = 12;

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  const params = await searchParams;
  const rawPage = params.page;
  let canonical = "/tuy-chinh";

  // Only real, unfiltered catalog pages get their own canonical URL.
  if (Object.keys(params).every((key) => key === "page") && typeof rawPage === "string" && /^[1-9]\d*$/.test(rawPage)) {
    const page = Number(rawPage);
    if (Number.isSafeInteger(page) && page > 1) {
      const total = await prisma.template.count({ where: { isActive: true } });
      if (page <= Math.ceil(total / PAGE_SIZE)) canonical += `?page=${page}`;
    }
  }

  return { ...CATALOG_METADATA, alternates: { canonical } };
}

function pageHref(params: SearchParams, page: number) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key !== "page" && typeof value === "string" && value.length > 0) query.set(key, value);
  }
  if (page > 1) query.set("page", String(page));
  const suffix = query.toString();
  return suffix ? "/tuy-chinh?" + suffix : "/tuy-chinh";
}

function buildOrder(sort?: string): Prisma.TemplateOrderByWithRelationInput {
  if (sort === "price-asc") return { basePrice: "asc" };
  if (sort === "price-desc") return { basePrice: "desc" };
  if (sort === "new") return { createdAt: "desc" };
  return { sortOrder: "asc" };
}

export default async function TemplatesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;

  const where: Prisma.TemplateWhereInput = {
    isActive: true,
    ...(params.line ? { productLine: params.line } : {}),
  };

  const query = (params.q ?? "").trim();
  const currentPage = Math.max(1, Number(params.page) || 1);

  let user;
  let total: number;
  let templates;
  let totalPages: number;

  if (query) {
    const [currentUserResult, all] = await Promise.all([
      currentUser(),
      prisma.template.findMany({
        where,
        orderBy: buildOrder(params.sort),
        include: { _count: { select: { projects: true } } },
      }),
    ]);
    user = currentUserResult;
    const ranked = all
      .map((template) => ({
        template,
        score: scoreTemplate(
          template,
          query,
          STYLE_LABEL[template.style] ?? "",
          SEASON_LABEL[template.season] ?? "",
        ),
      }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.template);
    total = ranked.length;
    totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    templates = ranked.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  } else {
    const [currentUserResult, count, list] = await Promise.all([
      currentUser(),
      prisma.template.count({ where }),
      prisma.template.findMany({
        where,
        orderBy: buildOrder(params.sort),
        include: { _count: { select: { projects: true } } },
        skip: (currentPage - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
    ]);
    user = currentUserResult;
    total = count;
    templates = list;
    totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  }

  return (
    <>
      <SiteHeader user={user ? { id: user.id, name: user.name, role: user.role } : null} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Trang chủ", path: "/" },
          { name: "Danh mục sản phẩm", path: "/tuy-chinh" },
        ])}
      />

      <main className="bg-white">
        <div className="border-b border-line bg-soft">
          <div className="container-x py-3">
            <nav className="flex items-center gap-1.5 text-[13px] text-muted" aria-label="Đường dẫn">
              <Link href="/" className="hover:text-brand">
                Trang chủ
              </Link>
              <ChevronRight size={13} />
              <span className="text-ink">Danh mục sản phẩm</span>
            </nav>
          </div>
        </div>

        <div className="container-x py-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Chọn mẫu để bắt đầu tùy chỉnh</p>
              <h1 className="mt-2">{params.q ? "Kết quả cho “" + params.q + "”" : "Danh mục sản phẩm"}</h1>
              <p className="mt-1.5 text-[14px] text-muted">
                {total} mẫu lịch để bàn in ảnh theo yêu cầu · chọn dòng lịch rồi vào thẳng Studio, bạn tự thay ảnh và video của mình cho 12 tháng
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {LINE_TABS.map((tab) => {
              const active = (params.line ?? "") === tab.match;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={
                    "rounded-full border px-4 py-1.5 text-[13.5px] font-medium transition-colors " +
                    (active
                      ? "border-brand bg-brand text-white"
                      : "border-line bg-white text-body hover:border-brand hover:text-brand")
                  }
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[248px_1fr] lg:gap-7">
            <aside className="lg:sticky lg:top-[186px] lg:self-start">
              <Suspense fallback={<div className="h-72" />}>
                <TemplateFilters total={total} />
              </Suspense>
            </aside>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-soft px-4 py-2.5">
                <p className="text-[13.5px] text-muted">
                  Hiển thị <span className="font-semibold text-ink">{templates.length}</span> / {total} mẫu
                </p>
                <Suspense fallback={null}>
                  <TemplateSort />
                </Suspense>
              </div>

              {templates.length === 0 ? (
                <div className="card mt-5 px-6 py-16 text-center">
                  <SearchX size={28} className="mx-auto text-muted" />
                  <h2 className="mt-4">Không có mẫu nào khớp bộ lọc này</h2>
                  <p className="mt-2 text-[14px] text-muted">Chọn dòng sản phẩm khác hoặc xem lại toàn bộ danh mục.</p>
                  <Link href="/tuy-chinh" className="btn btn-brand mt-6">
                    Xem tất cả mẫu lịch
                  </Link>
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {templates.map((template) => (
                    <div key={template.id}>
                      <TemplateProductCard
                        showDescription
                        template={{
                          id: template.id,
                          slug: template.slug,
                          name: template.name,
                          description: template.description,
                          coverUrl: template.coverUrl,
                          accentColor: template.accentColor,
                          paperColor: template.paperColor,
                          basePrice: template.basePrice,
                          season: template.season,
                          style: template.style,
                          productLine: template.productLine,
                          layout: template.layout,
                          orientation: template.orientation,
                          showLunar: template.showLunar,
                          sizeLabel: template.sizeLabel,
                          sheetCount: template.sheetCount,
                          badge: template.badge,
                          usedCount: template._count.projects,
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {totalPages > 1 && (
                <nav className="mt-8 flex flex-wrap items-center justify-center gap-1.5" aria-label="Phân trang">
                  {currentPage > 1 && (
                    <Link href={pageHref(params, currentPage - 1)} className="btn btn-outline btn-sm">
                      Trước
                    </Link>
                  )}
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(
                      (page) =>
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1),
                    )
                    .map((page, index, list) => {
                      const prev = list[index - 1];
                      const gap = prev && page - prev > 1;
                      return (
                        <span key={page} className="flex items-center gap-1.5">
                          {gap && <span className="px-1 text-muted">…</span>}
                          <Link
                            href={pageHref(params, page)}
                            aria-current={page === currentPage ? "page" : undefined}
                            className={
                              "grid h-9 min-w-9 place-items-center rounded-md border px-2 text-[13.5px] font-medium transition-colors " +
                              (page === currentPage
                                ? "border-brand bg-brand text-white"
                                : "border-line bg-white text-body hover:border-brand hover:text-brand")
                            }
                          >
                            {page}
                          </Link>
                        </span>
                      );
                    })}
                  {currentPage < totalPages && (
                    <Link href={pageHref(params, currentPage + 1)} className="btn btn-outline btn-sm">
                      Sau
                    </Link>
                  )}
                </nav>
              )}
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
