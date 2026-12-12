"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { CalendarCard } from "@/components/CalendarCard";
import { ACCENT_PRESETS, FONT_FAMILIES, LAYOUTS, NUMERAL_STYLES, PAPER_PRESETS, WOOD_BASES } from "@/lib/constants";
import { cx, layoutLabel } from "@/lib/utils";

export type DesignState = {
  layout: string;
  accentColor: string;
  accentColor2: string | null;
  paperColor: string;
  showLunar: boolean;
  woodBase: string;
  fontFamily: string;
  numeralStyle: string;
};

export function StudioDesignTab({
  projectId,
  year,
  templateName,
  orientation,
  previewImage,
  previewImages,
  value,
  onChange,
}: {
  projectId: string;
  year: number;
  templateName: string;
  orientation: string;
  previewImage: string | null;
  previewImages: (string | null)[];
  value: DesignState;
  onChange: (next: DesignState) => void;
}) {
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  async function save(patch: Partial<DesignState>) {
    const next = { ...value, ...patch };
    onChange(next);
    setSaving(true);

    await fetch("/api/projects/" + projectId, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });

    setSaving(false);
    setSavedAt(new Date().toLocaleTimeString("vi-VN"));
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-7">
        <div>
          <h2>Kiểu lịch</h2>
          <p className="mt-1.5 text-[14px] text-muted">
            Đổi bố cục, màu nhấn và màu giấy cho cả 12 tờ. Thay đổi lưu ngay và áp dụng lên bản in lẫn bản xem trước 3D.
            {saving && <span className="ml-2 text-brand">đang lưu…</span>}
            {!saving && savedAt && <span className="ml-2 text-success">đã lưu lúc {savedAt}</span>}
          </p>
        </div>

        <div>
          <p className="text-[14px] font-semibold text-ink">Bố cục thẻ</p>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {LAYOUTS.map((layout) => (
              <button
                key={layout.value}
                type="button"
                onClick={() => save({ layout: layout.value })}
                className={cx(
                  "rounded-md border p-2 text-left transition-colors",
                  value.layout === layout.value ? "border-brand" : "border-line hover:border-line-strong",
                )}
                aria-pressed={value.layout === layout.value}
              >
                <CalendarCard
                  month={1}
                  year={year}
                  imageUrl={previewImage}
                  secondImageUrl={previewImages[1] ?? previewImage}
                  thirdImageUrl={previewImages[2] ?? previewImage}
                  fourthImageUrl={previewImages[3] ?? previewImage}
                  accentColor={value.accentColor}
                  paperColor={value.paperColor}
                  templateName={templateName}
                  layout={layout.value}
                  orientation={orientation}
                  showLunar={value.showLunar}
                  fontFamily={value.fontFamily}
                  numeralStyle={value.numeralStyle}
                  accentColor2={value.accentColor2}
                  compact
                  className="rounded"
                />
                <p
                  className={cx(
                    "mt-2 text-[12px] font-medium",
                    value.layout === layout.value ? "text-brand" : "text-body",
                  )}
                >
                  {layout.label}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-[14px] font-semibold text-ink">Màu nhấn</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {ACCENT_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => save({ accentColor: preset.value })}
                  title={preset.label}
                  aria-label={"Màu nhấn " + preset.label}
                  className={cx(
                    "grid h-9 w-9 place-items-center rounded-md border-2 transition-colors",
                    value.accentColor === preset.value ? "border-ink" : "border-transparent",
                  )}
                  style={{ backgroundColor: preset.value }}
                >
                  {value.accentColor === preset.value && <Check size={15} className="text-white" />}
                </button>
              ))}
              <label
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-md border-2 border-dashed border-line-strong text-[10px] font-semibold text-muted transition-colors hover:border-ink hover:text-ink"
                title="Chọn màu tự do"
              >
                RGB
                <input
                  type="color"
                  value={value.accentColor}
                  onChange={(event) => save({ accentColor: event.target.value })}
                  className="sr-only"
                  aria-label="Chọn màu nhấn tự do"
                />
              </label>
            </div>
            <p className="mt-2 text-[12.5px] text-muted">
              Màu đang dùng: <span className="font-mono text-ink">{value.accentColor}</span>
            </p>
          </div>

          <div>
            <p className="text-[14px] font-semibold text-ink">Màu giấy</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {PAPER_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => save({ paperColor: preset.value })}
                  title={preset.label}
                  aria-label={"Màu giấy " + preset.label}
                  className={cx(
                    "grid h-9 w-9 place-items-center rounded-md border-2 transition-colors",
                    value.paperColor === preset.value ? "border-ink" : "border-line",
                  )}
                  style={{ backgroundColor: preset.value }}
                >
                  {value.paperColor === preset.value && <Check size={15} className="text-ink" />}
                </button>
              ))}
              <label
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-md border-2 border-dashed border-line-strong text-[10px] font-semibold text-muted transition-colors hover:border-ink hover:text-ink"
                title="Chọn màu tự do"
              >
                RGB
                <input
                  type="color"
                  value={value.paperColor}
                  onChange={(event) => save({ paperColor: event.target.value })}
                  className="sr-only"
                  aria-label="Chọn màu giấy tự do"
                />
              </label>
            </div>
            <p className="mt-2 text-[12.5px] text-muted">
              Màu đang dùng: <span className="font-mono text-ink">{value.paperColor}</span>
            </p>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-[14px] font-semibold text-ink">Font chữ trên tờ lịch</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {FONT_FAMILIES.map((font) => (
                <button
                  key={font.value}
                  type="button"
                  onClick={() => save({ fontFamily: font.value })}
                  className={cx(
                    "rounded-md border px-3.5 py-2.5 text-left transition-colors",
                    value.fontFamily === font.value ? "border-brand bg-brand-soft" : "border-line hover:border-ink",
                  )}
                  style={{ fontFamily: font.stack }}
                >
                  <span className="block text-[15px] font-semibold text-ink">{font.label}</span>
                  <span className="mt-0.5 block text-[13px] text-muted">Tháng Một · 2027</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[14px] font-semibold text-ink">Kiểu số ngày</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {NUMERAL_STYLES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => save({ numeralStyle: item.value })}
                  className={cx("chip", value.numeralStyle === item.value && "chip-active")}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <p className="mt-6 text-[14px] font-semibold text-ink">Màu ombre</p>
            <p className="mt-1 text-[12.5px] text-muted">
              Bật để tên tháng và ngày được đánh dấu chuyển sắc từ màu nhấn sang màu thứ hai.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => save({ accentColor2: value.accentColor2 ? null : "#B7894A" })}
                className={cx("chip", value.accentColor2 && "chip-active")}
              >
                {value.accentColor2 ? "Đang bật ombre" : "Bật ombre"}
              </button>
              {value.accentColor2 && (
                <>
                  {ACCENT_PRESETS.slice(0, 8).map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => save({ accentColor2: preset.value })}
                      title={preset.label}
                      aria-label={"Màu ombre " + preset.label}
                      className={cx(
                        "grid h-9 w-9 place-items-center rounded-md border-2 transition-colors",
                        value.accentColor2 === preset.value ? "border-ink" : "border-transparent",
                      )}
                      style={{ backgroundColor: preset.value }}
                    >
                      {value.accentColor2 === preset.value && <Check size={15} className="text-white" />}
                    </button>
                  ))}
                  <label
                    className="grid h-9 w-9 cursor-pointer place-items-center rounded-md border-2 border-dashed border-line-strong text-[10px] font-semibold text-muted transition-colors hover:border-ink hover:text-ink"
                    title="Chọn màu ombre tự do"
                  >
                    RGB
                    <input
                      type="color"
                      value={value.accentColor2}
                      onChange={(event) => save({ accentColor2: event.target.value })}
                      className="sr-only"
                      aria-label="Chọn màu ombre tự do"
                    />
                  </label>
                </>
              )}
            </div>
            {value.accentColor2 && (
              <div
                className="mt-3 h-3 w-full rounded-full"
                style={{ backgroundImage: "linear-gradient(90deg, " + value.accentColor + ", " + value.accentColor2 + ")" }}
                aria-hidden
              />
            )}
          </div>
        </div>

        <div>
          <p className="text-[14px] font-semibold text-ink">Lịch âm và ngày lễ</p>
          <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-md border border-line p-4">
            <input
              type="checkbox"
              checked={value.showLunar}
              onChange={(event) => save({ showLunar: event.target.checked })}
              className="mt-0.5 h-4 w-4 accent-[#d6342a]"
            />
            <span>
              <span className="block text-[14px] font-medium text-ink">In kèm âm lịch, can chi và ngày lễ</span>
              <span className="mt-0.5 block text-[13px] text-muted">
                Mỗi ô ngày có thêm số âm lịch nhỏ bên dưới. Chủ nhật và ngày lễ tô đỏ, tên ngày lễ in ở chân tờ.
              </span>
            </span>
          </label>
        </div>

        <div>
          <p className="text-[14px] font-semibold text-ink">Đế gỗ</p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {WOOD_BASES.map((wood) => (
              <button
                key={wood.value}
                type="button"
                onClick={() => save({ woodBase: wood.value })}
                className={cx(
                  "flex items-center gap-3 rounded-md border px-3 py-2.5 text-left transition-colors",
                  value.woodBase === wood.value ? "border-brand" : "border-line hover:border-line-strong",
                )}
              >
                <span className="h-7 w-7 shrink-0 rounded border border-line" style={{ backgroundColor: wood.hex }} />
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium text-ink">{wood.label}</span>
                  <span className="text-[12px] text-muted">
                    {wood.extra === 0 ? "Không phụ thu" : (wood.extra > 0 ? "+" : "−") + Math.abs(wood.extra) / 1000 + "k"}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:sticky lg:top-44 lg:self-start">
        <p className="text-[13px] font-semibold text-ink">Xem trước tháng Một</p>
        <div className="mt-3 rounded-md border border-line bg-soft p-4">
          <CalendarCard
            month={1}
            year={year}
            imageUrl={previewImage}
            secondImageUrl={previewImages[1] ?? previewImage}
            thirdImageUrl={previewImages[2] ?? previewImage}
            fourthImageUrl={previewImages[3] ?? previewImage}
            caption="Ảnh tháng Một của bạn"
            accentColor={value.accentColor}
            paperColor={value.paperColor}
            templateName={templateName}
            layout={value.layout}
            orientation={orientation}
            showLunar={value.showLunar}
            fontFamily={value.fontFamily}
            numeralStyle={value.numeralStyle}
            accentColor2={value.accentColor2}
            showQr
            className="mx-auto w-full max-w-[240px] rounded-md"
          />
        </div>
        <p className="mt-3 text-[12.5px] text-muted">
          Bố cục đang chọn: {layoutLabel(value.layout)}. Bản in và mô hình 3D đều dùng đúng thiết lập này.
        </p>
      </div>
    </div>
  );
}
