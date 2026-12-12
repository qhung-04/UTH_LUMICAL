"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2, Plus, Trash2 } from "lucide-react";
import { UploadField } from "@/components/UploadField";
import { TemplateCover } from "@/components/TemplateCover";
import { PRODUCT_LINES, SEASONS, STYLES } from "@/lib/constants";
import { cx, formatPrice, productLineLabel, seasonLabel, styleLabel } from "@/lib/utils";
import { useConfirm } from "@/components/ConfirmDialog";

export type AdminTemplate = {
  id: string;
  slug: string;
  name: string;
  description: string;
  coverUrl: string;
  season: string;
  style: string;
  productLine: string;
  basePrice: number;
  accentColor: string;
  paperColor: string;
  badge: string | null;
  isActive: boolean;
  projectCount: number;
};

export function TemplateManager({ templates }: { templates: AdminTemplate[] }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const { confirm: askConfirm, dialog: confirmDialog } = useConfirm();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    coverUrl: "",
    season: "ALL",
    style: "MINIMALIST",
    productLine: "CARD_WOOD",
    basePrice: 429000,
    accentColor: "#D5372B",
    paperColor: "#F5F2EC",
    badge: "",
  });
  const [creating, setCreating] = useState(false);

  async function toggleActive(template: AdminTemplate) {
    setBusyId(template.id);
    await fetch("/api/admin/templates", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: template.id, isActive: !template.isActive }),
    });
    setBusyId(null);
    router.refresh();
  }

  async function remove(template: AdminTemplate) {
    const agreed = await askConfirm({
      title: "Xóa mẫu “" + template.name + "”?",
      message: "Mẫu này sẽ biến mất khỏi danh mục sản phẩm. Nếu chỉ muốn tạm ẩn, hãy dùng nút tắt hiển thị.",
    });
    if (!agreed) return;
    setBusyId(template.id);
    setError(null);
    const response = await fetch("/api/admin/templates?id=" + template.id, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok) setError(result.message);
    setBusyId(null);
    router.refresh();
  }

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setCreating(true);
    setError(null);

    const response = await fetch("/api/admin/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const result = await response.json();

    if (!response.ok) setError(result.message || "Không tạo được mẫu lịch");
    else {
      setShowForm(false);
      setForm({ ...form, name: "", description: "", coverUrl: "", badge: "" });
      router.refresh();
    }
    setCreating(false);
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Quản lý mẫu lịch</p>
          <h1 className="mt-3 text-xl md:text-2xl">Mẫu lịch ({templates.length})</h1>
        </div>
        <button type="button" onClick={() => setShowForm((value) => !value)} className="btn btn-dark btn-sm">
          <Plus size={14} />
          {showForm ? "Đóng biểu mẫu" : "Thêm mẫu mới"}
        </button>
      </div>

      {error && (
        <p className="mt-6 flex items-start gap-2 border border-brand/35 bg-brand/6 px-4 py-3 text-sm text-brand">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}

      {showForm && (
        <form onSubmit={create} className="mt-7 grid gap-6 border border-line bg-white p-6 lg:grid-cols-[280px_1fr] rounded-md">
          <UploadField
            label="Ảnh bìa mẫu"
            accept="image/*"
            kind="image"
            folder="templates"
            value={form.coverUrl || null}
            onChange={(url) => setForm({ ...form, coverUrl: url ?? "" })}
            preview="image"
          />

          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="t-name">
                  Tên mẫu
                </label>
                <input
                  id="t-name"
                  className="field"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  required
                />
              </div>
              <div>
                <label className="field-label" htmlFor="t-price">
                  Giá cơ bản
                </label>
                <input
                  id="t-price"
                  type="number"
                  className="field"
                  value={form.basePrice}
                  onChange={(event) => setForm({ ...form, basePrice: Number(event.target.value) })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="field-label" htmlFor="t-desc">
                Mô tả
              </label>
              <textarea
                id="t-desc"
                className="field"
                rows={3}
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="field-label" htmlFor="t-season">
                  Mùa
                </label>
                <select
                  id="t-season"
                  className="field"
                  value={form.season}
                  onChange={(event) => setForm({ ...form, season: event.target.value })}
                >
                  {SEASONS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="t-style">
                  Phong cách
                </label>
                <select
                  id="t-style"
                  className="field"
                  value={form.style}
                  onChange={(event) => setForm({ ...form, style: event.target.value })}
                >
                  {STYLES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="t-line">
                  Dòng sản phẩm
                </label>
                <select
                  id="t-line"
                  className="field"
                  value={form.productLine}
                  onChange={(event) => setForm({ ...form, productLine: event.target.value })}
                >
                  {PRODUCT_LINES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="field-label" htmlFor="t-accent">
                  Màu nhấn
                </label>
                <input
                  id="t-accent"
                  type="color"
                  className="field h-11 p-1"
                  value={form.accentColor}
                  onChange={(event) => setForm({ ...form, accentColor: event.target.value })}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="t-paper">
                  Màu giấy
                </label>
                <input
                  id="t-paper"
                  type="color"
                  className="field h-11 p-1"
                  value={form.paperColor}
                  onChange={(event) => setForm({ ...form, paperColor: event.target.value })}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="t-badge">
                  Nhãn nổi bật
                </label>
                <input
                  id="t-badge"
                  className="field"
                  value={form.badge}
                  onChange={(event) => setForm({ ...form, badge: event.target.value })}
                  placeholder="Bán chạy"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-brand" disabled={creating}>
              {creating ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
              Lưu mẫu lịch
            </button>
          </div>
        </form>
      )}

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {templates.map((template) => (
          <div key={template.id} className={cx("border bg-white", template.isActive ? "border-line" : "border-dashed border-line opacity-65")}>
            <TemplateCover template={template} compact />
            <div className="p-4">
              <p className="font-bold text-lg leading-tight">{template.name}</p>
              <p className="mt-1 spec text-muted">
                {styleLabel(template.style)} · {seasonLabel(template.season)}
              </p>
              <p className="mt-1 spec text-muted">{productLineLabel(template.productLine)}</p>
              <p className="mt-3 spec">{formatPrice(template.basePrice)}</p>
              <p className="mt-1 spec text-muted">{template.projectCount} bộ lịch đang dùng</p>

              <div className="mt-4 flex items-center gap-2 border-t border-line pt-3">
                <button
                  type="button"
                  onClick={() => toggleActive(template)}
                  disabled={busyId === template.id}
                  className="chip flex-1 justify-center"
                >
                  {template.isActive ? <Eye size={11} /> : <EyeOff size={11} />}
                  {template.isActive ? "Đang hiện" : "Đang ẩn"}
                </button>
                <button
                  type="button"
                  onClick={() => remove(template)}
                  disabled={busyId === template.id}
                  className="text-muted transition-colors hover:text-brand"
                  aria-label={ "Xóa mẫu " + template.name}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {confirmDialog}
    </div>
  );
}
