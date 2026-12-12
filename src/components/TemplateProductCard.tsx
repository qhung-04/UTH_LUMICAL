import Link from "next/link";
import { ArrowRight, Ruler, ScanLine, Users } from "lucide-react";
import { ProductMockup } from "@/components/ProductMockup";
import { formatPrice, priceNote, productLineLabel, seasonLabel, styleLabel } from "@/lib/utils";

export type ProductCardTemplate = {
  id: string;
  slug: string;
  name: string;
  description?: string;
  coverUrl: string;
  accentColor: string;
  paperColor: string;
  basePrice: number;
  season: string;
  style: string;
  productLine: string;
  layout: string;
  orientation: string;
  showLunar: boolean;
  sizeLabel: string;
  sheetCount: number;
  badge: string | null;
  usedCount?: number;
};

export function TemplateProductCard({
  template,
  showDescription = false,
}: {
  template: ProductCardTemplate;
  showDescription?: boolean;
}) {
  return (
    <article className="card card-hover flex h-full flex-col overflow-hidden">
      <Link href={"/templates/" + template.slug} className="relative block bg-soft p-3">
        <div className="mx-auto flex aspect-[3/4] w-full max-w-[240px] items-center justify-center overflow-hidden rounded-[10px]">
          <ProductMockup template={template} productLine={template.productLine} />
        </div>
        {template.badge && (
          <span className="badge badge-brand absolute bottom-3 left-3">{template.badge}</span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link href={"/templates/" + template.slug}>
          <h3 className="text-[15px] font-semibold leading-snug text-ink hover:text-brand">{template.name}</h3>
        </Link>

        <p className="mt-1.5 text-[12.5px] text-muted">
          {productLineLabel(template.productLine)} · {styleLabel(template.style)} · {seasonLabel(template.season)}
        </p>

        {showDescription && template.description && (
          <p className="mt-2.5 line-clamp-2 text-[13px] leading-relaxed text-muted">{template.description}</p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-muted">
          <span className="flex items-center gap-1">
            <Ruler size={13} />
            {template.sizeLabel}
          </span>
          <span className="flex items-center gap-1">
            <ScanLine size={13} />
            {template.sheetCount} tờ
          </span>
          {typeof template.usedCount === "number" && template.usedCount > 0 && (
            <span className="flex items-center gap-1">
              <Users size={13} />
              {template.usedCount} người đã dùng
            </span>
          )}
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="price">{formatPrice(template.basePrice)}</p>
              <p className="text-[12px] text-muted">{priceNote(template.productLine, template.sheetCount)}</p>
            </div>
          </div>

          <div className="mt-3 flex gap-2">
            <Link href={"/custom-calendar?template=" + template.slug} className="btn btn-brand btn-sm flex-1">
              Thiết kế ngay
            </Link>
            <Link href={"/templates/" + template.slug} className="btn btn-outline btn-sm" aria-label="Xem chi tiết">
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
