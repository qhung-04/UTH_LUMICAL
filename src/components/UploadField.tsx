"use client";

import { useRef, useState } from "react";
import { Gauge, Loader2, Trash2, Upload } from "lucide-react";
import { cx } from "@/lib/utils";

type QualityScore = { score: number; label: string; detail: string; tone: "good" | "fair" | "poor" };

type UploadFieldProps = {
  label: string;
  hint?: string;
  accept: string;
  folder: string;
  kind?: "image" |"video" |"raw" |"auto";
  value?: string | null;
  onChange: (url: string | null) => void;
  onMeta?: (meta: { hasAudio: boolean | null; duration: number | null }) => void;
  preview?: "image" |"video" |"audio" |"none";
  minWidth?: number;
  minHeight?: number;
  maxSeconds?: number;
  endpoint?: string;
};

export function UploadField({
  label,
  hint,
  accept,
  folder,
  kind ="auto",
  value,
  onChange,
  onMeta,
  preview ="image",
  minWidth,
  minHeight,
  maxSeconds,
  endpoint = "/api/upload",
}: UploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [quality, setQuality] = useState<QualityScore | null>(null);

  async function checkImageSize(file: File) {
    if (!minWidth || !minHeight || !file.type.startsWith("image/")) return null;
    return new Promise<string | null>((resolve) => {
      const image = new Image();
      image.onload = () => {
        if (image.width < minWidth || image.height < minHeight) {
          resolve(
            "Ảnh " + image.width + "×" + image.height + "px nhỏ hơn mức khuyến nghị " + minWidth + "×" + minHeight + "px, bản in có thể bị vỡ hạt.",
          );
        } else resolve(null);
        URL.revokeObjectURL(image.src);
      };
      image.onerror = () => resolve(null);
      image.src = URL.createObjectURL(file);
    });
  }

  async function checkDuration(file: File) {
    if (!maxSeconds || !(file.type.startsWith("audio/") || file.type.startsWith("video/"))) return null;
    return new Promise<string | null>((resolve) => {
      const element = document.createElement(file.type.startsWith("audio/") ? "audio" : "video");
      element.preload = "metadata";
      element.onloadedmetadata = () => {
        const duration = element.duration;
        URL.revokeObjectURL(element.src);
        if (Number.isFinite(duration) && duration > maxSeconds + 0.5) {
          resolve("Tệp dài " + Math.round(duration) + " giây, vượt quá giới hạn " + maxSeconds + " giây. Vui lòng chọn tệp ngắn hơn.");
        } else resolve(null);
      };
      element.onerror = () => resolve(null);
      element.src = URL.createObjectURL(file);
    });
  }

  async function scoreImage(file: File): Promise<QualityScore | null> {
    if (!file.type.startsWith("image/") || preview !== "image") return null;

    return new Promise<QualityScore | null>((resolve) => {
      const image = new Image();
      image.onload = () => {
        const targetWidth = minWidth ?? 1200;
        const targetHeight = minHeight ?? 1600;
        const resolutionRatio = Math.min(image.width / targetWidth, image.height / targetHeight);
        const resolutionScore = Math.max(0, Math.min(1, resolutionRatio)) * 55;

        const canvas = document.createElement("canvas");
        canvas.width = 120;
        canvas.height = 120;
        const context = canvas.getContext("2d");
        let detailScore = 25;
        let contrastScore = 20;

        if (context) {
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
          const luminance: number[] = [];
          for (let index = 0; index < data.length; index += 4) {
            luminance.push(0.299 * data[index] + 0.587 * data[index + 1] + 0.114 * data[index + 2]);
          }
          const mean = luminance.reduce((sum, value) => sum + value, 0) / luminance.length;
          const variance = luminance.reduce((sum, value) => sum + (value - mean) ** 2, 0) / luminance.length;
          contrastScore = Math.max(0, Math.min(1, Math.sqrt(variance) / 58)) * 20;

          let edgeSum = 0;
          for (let row = 1; row < canvas.height - 1; row += 1) {
            for (let column = 1; column < canvas.width - 1; column += 1) {
              const center = luminance[row * canvas.width + column];
              edgeSum += Math.abs(center - luminance[row * canvas.width + column + 1]);
              edgeSum += Math.abs(center - luminance[(row + 1) * canvas.width + column]);
            }
          }
          const edgeAverage = edgeSum / ((canvas.width - 2) * (canvas.height - 2) * 2);
          detailScore = Math.max(0, Math.min(1, edgeAverage / 14)) * 25;
        }

        const score = Math.round(resolutionScore + contrastScore + detailScore);
        URL.revokeObjectURL(image.src);

        if (score >= 75) {
          resolve({
            score,
            label: "Ảnh đạt chuẩn in",
            detail: image.width + "×" + image.height + "px · đủ nét cho bản in 300 DPI và nhận diện AR.",
            tone: "good",
          });
        } else if (score >= 50) {
          resolve({
            score,
            label: "Ảnh dùng được",
            detail:
              image.width + "×" + image.height + "px · in vẫn ổn nhưng nên chọn ảnh nét và nhiều chi tiết hơn để camera bắt nhanh.",
            tone: "fair",
          });
        } else {
          resolve({
            score,
            label: "Nên đổi ảnh khác",
            detail:
              image.width + "×" + image.height + "px · ảnh thiếu chi tiết hoặc độ tương phản, bản in dễ bệt và AR khó nhận diện.",
            tone: "poor",
          });
        }
      };
      image.onerror = () => resolve(null);
      image.src = URL.createObjectURL(file);
    });
  }

  async function handleFile(file: File) {
    setLoading(true);
    setError(null);
    setWarning(null);
    setQuality(null);

    const durationError = await checkDuration(file);
    if (durationError) {
      setError(durationError);
      setLoading(false);
      return;
    }

    const sizeWarning = await checkImageSize(file);
    if (sizeWarning) setWarning(sizeWarning);

    const imageQuality = await scoreImage(file);
    if (imageQuality) setQuality(imageQuality);

    const form = new FormData();
    form.append("file", file);
    form.append("folder", folder);
    form.append("kind", kind);

    try {
      const response = await fetch(endpoint, { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) {
        setError(result.message || "Tải tệp lên thất bại");
      } else {
        onChange(result.data.url);
        onMeta?.({ hasAudio: result.data.hasAudio ?? null, duration: result.data.duration ?? null });
      }
    } catch {
      setError("Không kết nối được máy chủ tải tệp");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <label className="field-label mb-0">{label}</label>
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange(null);
              setWarning(null);
              setQuality(null);
            }}
            className="flex items-center gap-1 spec text-brand hover:underline"
          >
            <Trash2 size={11} />
            Gỡ
          </button>
        )}
      </div>

      <div className="mt-2">
        {value && preview === "image" && (
          <img src={value} alt={label} className="mb-2.5 aspect-[3/4] w-full border border-line object-cover" />
        )}
        {value && preview === "video" && (
          <video src={value} controls playsInline className="mb-2.5 w-full border border-line bg-black" />
        )}
        {value && preview === "audio" && <audio src={value} controls className="mb-2.5 w-full" />}

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 border border-dashed border-line px-4 py-3 text-sm text-muted transition-colors hover:border-ink hover:text-ink disabled:opacity-50 rounded-md"
        >
          {loading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
          {loading ? "Đang tải lên…" : value ? "Đổi tệp khác" : "Chọn tệp từ máy"}
        </button>

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) handleFile(file);
            event.target.value ="";
          }}
        />
      </div>

      {quality && (
        <div
          className={cx(
            "mt-2.5 rounded-md border px-3 py-2.5",
            quality.tone === "good" && "border-success/40 bg-success/8",
            quality.tone === "fair" && "border-star/45 bg-star/10",
            quality.tone === "poor" && "border-brand/40 bg-brand/6",
          )}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
              <Gauge size={14} className={quality.tone === "good" ? "text-success" : quality.tone === "fair" ? "text-star" : "text-brand"} />
              {quality.label}
            </span>
            <span className="font-mono text-[13px] font-semibold text-ink">{quality.score}/100</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white">
            <span
              className={cx(
                "block h-full rounded-full",
                quality.tone === "good" && "bg-success",
                quality.tone === "fair" && "bg-star",
                quality.tone === "poor" && "bg-brand",
              )}
              style={{ width: quality.score + "%" }}
            />
          </div>
          <p className="mt-2 text-[12.5px] leading-snug text-muted">{quality.detail}</p>
        </div>
      )}

      {hint && !error && !warning && <p className="mt-2 spec text-muted">{hint}</p>}
      {warning && <p className="mt-2 spec text-star">{warning}</p>}
      {error && <p className="mt-2 spec text-brand">{error}</p>}
    </div>
  );
}
