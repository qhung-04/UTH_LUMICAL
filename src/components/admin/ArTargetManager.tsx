"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ExternalLink, Loader2, ScanLine, Upload, X } from "lucide-react";
import { MONTH_LABELS } from "@/lib/constants";
import { cx } from "@/lib/utils";

export type TargetMonth = {
  month: number;
  imageUrl: string | null;
  targetUrl: string | null;
};

export function ArTargetManager({
  projectId,
  shareToken,
  months: initial,
}: {
  projectId: string;
  shareToken: string;
  months: TargetMonth[];
}) {
  const [months, setMonths] = useState(initial);
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function saveTarget(month: number, targetUrl: string | null) {
    setBusy(month);
    setError(null);

    const response = await fetch("/api/projects/" + projectId + "/months", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ month, targetUrl }),
    });

    if (!response.ok) {
      const result = await response.json();
      setError(result.message || "Không lưu được tệp nhận diện");
    } else {
      setMonths((prev) => prev.map((item) => (item.month === month ? { ...item, targetUrl } : item)));
    }
    setBusy(null);
  }

  async function upload(month: number, file: File) {
    setBusy(month);
    setError(null);

    const form = new FormData();
    form.append("file", file);
    form.append("folder", "targets/" + projectId);
    form.append("kind", "raw");

    try {
      const response = await fetch("/api/upload", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) {
        setError(result.message || "Tải tệp .mind thất bại");
        setBusy(null);
        return;
      }
      await saveTarget(month, result.data.url);
    } catch {
      setError("Không kết nối được máy chủ tải tệp");
      setBusy(null);
    }
  }

  const ready = months.filter((month) => month.targetUrl).length;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="spec text-muted">Tệp nhận diện AR</p>
          <h2 className="mt-2 text-2xl">Target .mind cho từng tháng</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Biên dịch ảnh in thành tệp .mind bằng công cụ MindAR Image Targets Compiler, rồi tải lên đúng tháng. Thiếu
            tệp này thì trang quét vẫn chạy nhưng ở chế độ xem trực tiếp, không bám theo tờ giấy.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="https://hiukim.github.io/mind-ar-js-doc/tools/compile"
            target="_blank"
            rel="noreferrer"
            className="btn btn-ghost btn-sm"
          >
            <ExternalLink size={14} />
            Mở trình biên dịch
          </a>
          <Link href={ "/scan/" + shareToken} className="btn btn-dark btn-sm">
            <ScanLine size={14} />
            Quét test QC
          </Link>
        </div>
      </div>

      <p className="mt-5 spec text-muted">
        {ready}/12 tháng đã có tệp nhận diện
      </p>

      {error && (
        <p className="mt-4 border border-brand/35 bg-brand/6 px-4 py-3 text-sm text-brand">{error}</p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {months.map((month) => (
          <div
            key={month.month}
            className={cx("border bg-white p-4", month.targetUrl ? "border-success" : "border-line")}
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">{MONTH_LABELS[month.month - 1]}</p>
              {month.targetUrl ? (
                <span className="flex items-center gap-1 spec text-success">
                  <Check size={11} />
                  Sẵn sàng
                </span>
              ) : (
                <span className="spec text-muted">Chưa có</span>
              )}
            </div>

            {month.imageUrl ? (
              <img
                src={month.imageUrl}
                alt={MONTH_LABELS[month.month - 1]}
                className="mt-3 aspect-[3/4] w-full border border-line object-cover"
              />
            ) : (
              <div className="mt-3 grid aspect-[3/4] w-full place-items-center border border-dashed border-line spec text-muted rounded-md">
                Chưa có ảnh in
              </div>
            )}

            <label className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 border border-dashed border-line px-3 py-2.5 text-[13px] text-muted transition-colors hover:border-ink hover:text-ink rounded-md">
              {busy === month.month ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
              {busy === month.month ? "Đang xử lý…" : month.targetUrl ? "Thay tệp .mind" : "Tải tệp .mind"}
              <input
                type="file"
                accept=".mind"
                className="hidden"
                disabled={busy !== null}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) upload(month.month, file);
                  event.target.value ="";
                }}
              />
            </label>

            {month.targetUrl && (
              <button
                type="button"
                onClick={() => saveTarget(month.month, null)}
                disabled={busy !== null}
                className="mt-2 flex w-full items-center justify-center gap-1.5 spec text-brand hover:underline"
              >
                <X size={11} />
                Gỡ tệp nhận diện
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
