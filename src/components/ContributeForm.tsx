"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, Check, Loader2, Send } from "lucide-react";
import { UploadField } from "@/components/UploadField";
import { AudioRecorder } from "@/components/AudioRecorder";
import { MONTH_LABELS } from "@/lib/constants";
import { avatarFallback, cx } from "@/lib/utils";

const AVATAR_SEEDS = ["Mai", "Bình", "Cường", "Duyên", "Hùng", "Lan", "Nam", "Oanh", "Phúc", "Quyên", "Sơn", "Trang"];

export function ContributeForm({ token, projectTitle }: { token: string; projectTitle: string }) {
  const [form, setForm] = useState({
    name: "",
    relation: "",
    avatarUrl: "",
    message: "",
    mediaUrl: "",
    mediaType: "NONE" as "NONE" |"AUDIO" |"VIDEO",
    month: 1,
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const response = await fetch("/api/wishes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, ...form, avatarUrl: form.avatarUrl || avatarFallback(form.name) }),
    });
    const result = await response.json();

    if (!response.ok) {
      setError(result.message || "Không gửi được lời chúc");
      setLoading(false);
      return;
    }

    setDone(true);
    setLoading(false);
  }

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="border border-line bg-white p-10 text-center rounded-md"
      >
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-success text-white">
          <Check size={24} />
        </span>
        <h2 className="mt-6 text-3xl">Đã gửi rồi!</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Lời chúc của bạn đang chờ chủ bộ lịch duyệt. Duyệt xong, avatar của bạn sẽ hiện lên khi người nhận quét tờ
          lịch “{projectTitle}”.
        </p>
        <button
          type="button"
          onClick={() => {
            setDone(false);
            setForm({ name: "", relation: "", avatarUrl: "", message: "", mediaUrl: "", mediaType: "NONE", month: 1 });
          }}
          className="btn btn-outline mt-8"
        >
          Gửi thêm cho người khác
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-7 border border-line bg-white p-6 md:p-8 rounded-md">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="c-name">
            Tên của bạn
          </label>
          <input
            id="c-name"
            className="field"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            placeholder="Họ và tên của bạn"
            required
          />
        </div>
        <div>
          <label className="field-label" htmlFor="c-relation">
            Bạn là ai của họ
          </label>
          <input
            id="c-relation"
            className="field"
            value={form.relation}
            onChange={(event) => setForm({ ...form, relation: event.target.value })}
            placeholder="Bạn cùng lớp / Đồng nghiệp"
          />
        </div>
      </div>

      <div>
        <p className="field-label">Ảnh đại diện</p>
        <div className="grid gap-5 sm:grid-cols-[160px_1fr]">
          <UploadField
            label="Tải ảnh của bạn"
            accept="image/*"
            kind="image"
            folder={ "contribute/" + token}
            value={form.avatarUrl || null}
            onChange={(url) => setForm({ ...form, avatarUrl: url ?? "" })}
            preview="image"
          />
          <div>
            <p className="spec text-muted">Hoặc chọn một avatar dựng sẵn</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {AVATAR_SEEDS.map((seed) => {
                const url = avatarFallback(seed + token);
                return (
                  <button
                    key={seed}
                    type="button"
                    onClick={() => setForm({ ...form, avatarUrl: url })}
                    className={cx(
                      "h-12 w-12 overflow-hidden rounded-full border-2 transition-colors",
                      form.avatarUrl === url ? "border-brand" : "border-line hover:border-ink",
                    )}
                    aria-label={ "Chọn avatar " + seed}
                  >
                    <img src={url} alt={seed} className="h-full w-full bg-soft" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="c-message">
          Lời chúc
        </label>
        <textarea
          id="c-message"
          className="field"
          rows={5}
          maxLength={600}
          value={form.message}
          onChange={(event) => setForm({ ...form, message: event.target.value })}
          placeholder="Chúc cậu năm mới nhiều sức khỏe, học ra học chơi ra chơi, và nhớ về họp lớp nha!"
          required
        />
        <p className="mt-2 spec text-muted">{form.message.length}/600 ký tự</p>
      </div>

      <div>
        <label className="field-label" htmlFor="c-month">
          Gắn vào tháng nào
        </label>
        <select
          id="c-month"
          className="field"
          value={form.month}
          onChange={(event) => setForm({ ...form, month: Number(event.target.value) })}
        >
          {MONTH_LABELS.map((label, index) => (
            <option key={label} value={index + 1}>
              {label}
            </option>
          ))}
        </select>
        <p className="mt-2 spec text-muted">
          Avatar của bạn sẽ hiện rõ hơn khi người nhận quét đúng tờ lịch tháng này.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <AudioRecorder
          value={form.mediaType === "AUDIO" ? form.mediaUrl || null : null}
          onChange={(url) => setForm({ ...form, mediaUrl: url ?? "", mediaType: url ? "AUDIO" : "NONE" })}
          folder={ "contribute/" + token + "/voice"}
        />

        <UploadField
          label="Hoặc gửi video chúc mừng"
          hint="MP4 hoặc MOV, dưới 60 giây"
          accept="video/*"
          kind="video"
          folder={ "contribute/" + token + "/videos"}
          value={form.mediaType === "VIDEO" ? form.mediaUrl || null : null}
          onChange={(url) => setForm({ ...form, mediaUrl: url ?? "", mediaType: url ? "VIDEO" : "NONE" })}
          preview="video"
        />
      </div>

      {error && (
        <p className="flex items-start gap-2 border border-brand/35 bg-brand/6 px-3.5 py-2.5 text-sm text-brand">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}

      <button type="submit" className="btn btn-brand btn-lg w-full" disabled={loading}>
        {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        Gửi lời chúc
      </button>
    </form>
  );
}
