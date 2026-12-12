"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowRight, Loader2, Sparkles } from "lucide-react";
import Link from "next/link";
import { TemplateCover } from "@/components/TemplateCover";
import { formatPrice, productLineLabel } from "@/lib/utils";

export type TemplateOption = {
  id: string;
  slug: string;
  name: string;
  coverUrl: string;
  basePrice: number;
  season: string;
  style: string;
  productLine: string;
  badge: string | null;
  accentColor: string;
  paperColor: string;
  layout: string;
  orientation: string;
  showLunar: boolean;
};

export function NewProjectForm({ template }: { template: TemplateOption }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [year, setYear] = useState(new Date().getFullYear() + 1);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const response = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        templateId: template.id,
        title,
        year,
        woodBase: template.productLine === "CARD_WOOD" ? "OAK" : "NONE",
        tarotEnabled: true,
      }),
    });
    const result = await response.json();

    if (!response.ok) {
      setError(result.message || "Không tạo được bộ lịch");
      setLoading(false);
      return;
    }

    router.push("/custom-calendar/" + result.data.id);
  }

  return (
    <form onSubmit={submit} className="card mx-auto grid max-w-3xl gap-8 p-6 md:grid-cols-[200px_1fr] md:p-8" data-testid="new-project-form">
      <div>
        <div className="mx-auto w-full max-w-[200px]">
          <TemplateCover template={template} compact maxWidth="100%" />
        </div>
        <p className="mt-3 text-center text-[15px] font-bold leading-tight text-ink">{template.name}</p>
        <p className="mt-1 text-center text-[12.5px] text-muted">
          {productLineLabel(template.productLine)} · {formatPrice(template.basePrice)}
        </p>
        <Link href="/tuy-chinh" className="mt-3 flex items-center justify-center gap-1 text-[13px] text-muted hover:text-brand">
          <ArrowLeft size={13} />
          Chọn mẫu khác
        </Link>
      </div>

      <div className="space-y-5">
        <div>
          <label className="field-label" htmlFor="title">
            Tên bộ lịch <span className="text-brand">*</span>
          </label>
          <input
            id="title"
            className="field"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Lịch kỷ niệm nhà mình 2027"
            required
            autoFocus
          />
          <p className="mt-1.5 text-[12.5px] text-muted">Tên này in trên bìa trước và hiện trong tài khoản của bạn.</p>
        </div>

        <div>
          <label className="field-label" htmlFor="year">
            Năm lịch
          </label>
          <select id="year" className="field" value={year} onChange={(event) => setYear(Number(event.target.value))}>
            {[0, 1, 2, 3, 4, 5].map((offset) => {
              const value = new Date().getFullYear() + offset;
              return (
                <option key={value} value={value}>
                  {value}
                </option>
              );
            })}
          </select>
        </div>

        <div className="border-t border-line pt-4">
          <div className="flex items-center justify-between text-[13.5px] text-muted">
            <span>Tạm tính một bộ</span>
            <span className="text-[19px] font-bold text-brand">{formatPrice(template.basePrice)}</span>
          </div>
          <p className="mt-1.5 flex items-start gap-1.5 text-[12.5px] text-muted">
            <Sparkles size={13} className="mt-0.5 shrink-0 text-gold" />
            Đã gồm QR Tarot bìa trước và video recap bìa sau. Chưa gồm phí vận chuyển, đặt nhiều bộ được giảm giá ở bước thanh toán.
          </p>
        </div>

        {error && (
          <p className="flex items-start gap-2 rounded-md border border-brand/35 bg-brand/6 px-3.5 py-2.5 text-sm text-brand" role="alert">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-brand btn-lg w-full" disabled={loading || !title.trim()}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : null}
          Vào Studio thiết kế
          {!loading && <ArrowRight size={16} />}
        </button>

        <p className="spec text-muted">Tạo bộ lịch chưa mất phí. Bạn chỉ trả tiền ở bước đặt in.</p>
      </div>
    </form>
  );
}
