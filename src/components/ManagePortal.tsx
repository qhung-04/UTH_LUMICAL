"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Check, KeyRound, Loader2, RefreshCw, ScanLine } from "lucide-react";
import { UploadField } from "@/components/UploadField";
import { AudioRecorder } from "@/components/AudioRecorder";
import { MONTH_LABELS } from "@/lib/constants";
import { cx } from "@/lib/utils";

type ManageMonth = {
  month: number;
  imageUrl: string | null;
  videoUrl: string | null;
  audioUrl: string | null;
  caption: string | null;
  wishText: string | null;
  spotifyUrl: string | null;
};

type ManageData = {
  id: string;
  title: string;
  year: number;
  templateName: string;
  shareToken: string;
  months: ManageMonth[];
};

export function ManagePortal({ token }: { token: string }) {
  const [pin, setPin] = useState("");
  const [data, setData] = useState<ManageData | null>(null);
  const [active, setActive] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  async function unlock(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const response = await fetch("/api/manage/" + token, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    const result = await response.json();

    if (!response.ok) setError(result.message || "Không mở được trang quản lý");
    else setData(result.data);
    setLoading(false);
  }

  async function save(month: number, patch: Partial<ManageMonth>) {
    setData((prev) =>
      prev
        ? { ...prev, months: prev.months.map((item) => (item.month === month ? { ...item, ...patch } : item)) }
        : prev,
    );

    await fetch("/api/manage/" + token, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin, month, ...patch }),
    });

    setSavedAt(new Date().toLocaleTimeString("vi-VN"));
  }

  if (!data) {
    return (
      <div className="mx-auto w-full max-w-sm">
        <div className="border border-line bg-white p-8 rounded-md">
          <span className="grid h-12 w-12 place-items-center border border-line text-brand">
            <KeyRound size={20} />
          </span>
          <h1 className="mt-6 text-3xl">Nhập mã PIN</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Mã PIN nằm trong mục Bộ lịch của bạn ở trang Tài khoản, hoặc in kèm trong phiếu giao hàng.
          </p>

          <form onSubmit={unlock} className="mt-7 space-y-5">
            <div>
              <label className="field-label" htmlFor="pin">
                Mã PIN
              </label>
              <input
                id="pin"
                className="field text-center font-mono text-2xl tracking-[0.4em]"
                value={pin}
                onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                inputMode="numeric"
                required
              />
            </div>

            {error && (
              <p className="flex items-start gap-2 border border-brand/35 bg-brand/6 px-3.5 py-2.5 text-sm text-brand">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                {error}
              </p>
            )}

            <button type="submit" className="btn btn-brand w-full" disabled={loading}>
              {loading ? <Loader2 size={15} className="animate-spin" /> : <KeyRound size={15} />}
              Mở trang quản lý
            </button>
          </form>
        </div>

        <p className="mt-6 text-center spec text-muted">
          Bộ lịch mẫu dùng mã PIN 246810 để bạn thử.
        </p>
      </div>
    );
  }

  const current = data.months.find((month) => month.month === active) ?? data.months[0];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-line pb-6">
        <div>
          <p className="eyebrow">Cập nhật nội dung từ xa</p>
          <h1 className="mt-3 text-xl md:text-2xl">{data.title}</h1>
          <p className="mt-2 spec text-muted">
            {data.templateName} · {data.year}
            {savedAt && <span className="ml-3 text-success">Đã lưu lúc {savedAt}</span>}
          </p>
        </div>
        <Link href={ "/scan/" + data.shareToken} className="btn btn-ghost btn-sm">
          <ScanLine size={14} />
          Xem kết quả khi quét
        </Link>
      </div>

      <p className="mt-6 flex items-start gap-2 border border-success/35 bg-success/8 px-4 py-3 text-sm text-success">
        <RefreshCw size={15} className="mt-0.5 shrink-0" />
        Nội dung bạn đổi ở đây có hiệu lực ngay với mọi người quét lịch, không cần in lại thẻ hay đổi mã QR.
      </p>

      <div className="mt-8 flex flex-wrap gap-1.5 pb-2">
        {data.months.map((month) => (
          <button
            key={month.month}
            type="button"
            onClick={() => setActive(month.month)}
            className={cx("chip", active === month.month && "chip-active")}
          >
            {MONTH_LABELS[month.month - 1]}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.22 }}
          className="mt-6 grid gap-8 lg:grid-cols-[300px_1fr]"
        >
          <div className="border border-line bg-white p-5 rounded-md">
            <p className="spec text-muted">Ảnh đã in trên thẻ</p>
            {current.imageUrl ? (
              <img
                src={current.imageUrl}
                alt={MONTH_LABELS[current.month - 1]}
                className="mt-3 aspect-[3/4] w-full border border-line object-cover"
              />
            ) : (
              <div className="mt-3 grid aspect-[3/4] w-full place-items-center border border-dashed border-line text-sm text-muted rounded-md">
                Chưa có ảnh in
              </div>
            )}
            <p className="mt-3 spec text-muted">
              Ảnh in không đổi được vì thẻ đã sản xuất. Bạn chỉ đổi phần nội dung AR.
            </p>
          </div>

          <div className="space-y-6">
            <UploadField
              label="Video hiện khi quét"
              hint="Thay video mới, người quét sẽ thấy ngay lần quét kế tiếp"
              accept="video/*"
              kind="video"
              folder={ "manage/" + token + "/videos"}
              value={current.videoUrl}
              onChange={(url) => save(current.month, { videoUrl: url })}
              preview="video"
            />

            <AudioRecorder
              value={current.audioUrl}
              onChange={(url) => save(current.month, { audioUrl: url })}
              folder={ "manage/" + token + "/voice"}
            />

            <div>
              <label className="field-label" htmlFor="m-spotify">
                Liên kết Spotify
              </label>
              <input
                id="m-spotify"
                className="field"
                defaultValue={current.spotifyUrl ?? ""}
                onBlur={(event) => save(current.month, { spotifyUrl: event.target.value })}
                placeholder="https://open.spotify.com/track/..."
              />
            </div>

            <p className="flex items-center gap-2 spec text-muted">
              <Check size={12} className="text-success" />
              Mỗi thay đổi tự lưu khi bạn rời khỏi ô nhập.
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
