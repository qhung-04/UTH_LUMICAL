"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, ImagePlus, Loader2, MessageSquarePlus, Star, Trash2, X } from "lucide-react";
import { avatarFallback, formatDate } from "@/lib/utils";

type Review = {
  id: string;
  name: string;
  role: string | null;
  rating: number;
  body: string;
  imageUrl: string | null;
  createdAt: string;
};

type ReviewsSectionProps = {
  initialItems: Review[];
  initialTotal: number;
};

const PAGE_SIZE = 4;

function Stars({ value, size = 15 }: { value: number; size?: number }) {
  return (
    <div className="flex gap-0.5 text-star" aria-label={value + " sao"}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          size={size}
          fill={index < value ? "currentColor" : "none"}
          strokeWidth={index < value ? 0 : 1.5}
          className={index < value ? "" : "text-line-strong"}
        />
      ))}
    </div>
  );
}

export function ReviewsSection({ initialItems, initialTotal }: ReviewsSectionProps) {
  const [items, setItems] = useState<Review[]>(initialItems);
  const [total, setTotal] = useState(initialTotal);
  const [loadingMore, setLoadingMore] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [values, setValues] = useState({ name: "", role: "", rating: 5, body: "" });
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!success) return;
    const timer = window.setTimeout(() => setSuccess(null), 5000);
    return () => window.clearTimeout(timer);
  }, [success]);

  const hasMore = items.length < total;

  async function loadMore() {
    setLoadingMore(true);
    try {
      const response = await fetch("/api/reviews?skip=" + items.length + "&take=" + PAGE_SIZE);
      const result = await response.json();
      if (response.ok) {
        setItems((prev) => [...prev, ...result.data.items]);
        setTotal(result.data.total);
      }
    } finally {
      setLoadingMore(false);
    }
  }

  async function uploadImage(file: File) {
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", "reviews");
      form.append("kind", "image");
      const response = await fetch("/api/upload", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Không tải được ảnh");
      setImageUrl(result.data.url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Không tải được ảnh");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, imageUrl: imageUrl ?? "" }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Không gửi được đánh giá");
      setItems((prev) => [result.data, ...prev]);
      setTotal((prev) => prev + 1);
      setValues({ name: "", role: "", rating: 5, body: "" });
      setImageUrl(null);
      setFormOpen(false);
      setSuccess("Cảm ơn bạn, đánh giá đã được đăng.");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Không gửi được đánh giá");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button type="button" className="btn btn-brand" onClick={() => setFormOpen((open) => !open)}>
          <MessageSquarePlus size={16} />
          {formOpen ? "Đóng biểu mẫu" : "Viết đánh giá của bạn"}
        </button>
        {success && <p className="text-[14px] font-medium text-success">{success}</p>}
      </div>

      {formOpen && (
        <form onSubmit={submit} className="card mx-auto mt-6 max-w-2xl p-6" data-testid="review-form">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="review-name">
                Tên của bạn
              </label>
              <input
                id="review-name"
                className="field"
                value={values.name}
                onChange={(event) => setValues((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="Nguyễn Thu Hà"
                required
              />
            </div>
            <div>
              <label className="field-label" htmlFor="review-role">
                Bạn tặng lịch cho ai
              </label>
              <input
                id="review-role"
                className="field"
                value={values.role}
                onChange={(event) => setValues((prev) => ({ ...prev, role: event.target.value }))}
                placeholder="Tặng bố mẹ dịp Tết"
              />
            </div>
          </div>

          <div className="mt-4">
            <p className="field-label">Mức độ hài lòng</p>
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, index) => {
                const value = index + 1;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-label={value + " sao"}
                    onClick={() => setValues((prev) => ({ ...prev, rating: value }))}
                    className="rounded-sm p-0.5 text-star transition-transform hover:scale-110"
                  >
                    <Star
                      size={24}
                      fill={value <= values.rating ? "currentColor" : "none"}
                      strokeWidth={value <= values.rating ? 0 : 1.5}
                      className={value <= values.rating ? "" : "text-line-strong"}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4">
            <label className="field-label" htmlFor="review-body">
              Cảm nhận của bạn
            </label>
            <textarea
              id="review-body"
              className="field min-h-[110px]"
              value={values.body}
              onChange={(event) => setValues((prev) => ({ ...prev, body: event.target.value }))}
              placeholder="Chất giấy, màu in, trải nghiệm quét AR, cảm xúc của người nhận…"
              required
              minLength={10}
              maxLength={800}
            />
          </div>

          <div className="mt-4">
            <p className="field-label">Ảnh kèm theo (không bắt buộc)</p>
            {imageUrl ? (
              <div className="relative inline-block">
                <img src={imageUrl} alt="Ảnh đánh giá" className="h-28 w-28 rounded-md border border-line object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrl(null)}
                  className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full border border-line bg-white text-brand"
                  aria-label="Gỡ ảnh"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ) : (
              <label className="btn btn-outline btn-sm cursor-pointer">
                {uploading ? <Loader2 size={15} className="animate-spin" /> : <ImagePlus size={15} />}
                {uploading ? "Đang tải ảnh…" : "Tải ảnh lên"}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) uploadImage(file);
                  }}
                />
              </label>
            )}
          </div>

          {error && (
            <p className="mt-4 flex items-start gap-2 border border-brand/35 bg-brand/6 px-3.5 py-2.5 text-sm text-brand" role="alert">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              {error}
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            <button type="submit" className="btn btn-brand" disabled={submitting || uploading}>
              {submitting ? <Loader2 size={16} className="animate-spin" /> : null}
              Gửi đánh giá
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setFormOpen(false)}>
              <X size={15} />
              Hủy
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="card mx-auto mt-8 max-w-xl p-8 text-center">
          <Star size={28} className="mx-auto text-star" fill="currentColor" strokeWidth={0} />
          <p className="mt-3 text-[16px] font-semibold text-ink">Chưa có đánh giá nào</p>
          <p className="mt-1.5 text-[14px] text-muted">
            Hãy là người đầu tiên chia sẻ cảm nhận về bộ lịch LumiCal của bạn.
          </p>
        </div>
      ) : (
        <div className="mt-9 grid gap-5 md:grid-cols-2" data-testid="review-list">
          {items.map((review) => (
            <figure key={review.id} className="card-chunky flex h-full flex-col overflow-hidden p-6">
              <div className="flex items-center justify-between gap-3">
                <Stars value={review.rating} />
                <span className="text-[12.5px] text-muted">{formatDate(review.createdAt)}</span>
              </div>
              <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-body">“{review.body}”</blockquote>
              {review.imageUrl && (
                <img
                  src={review.imageUrl}
                  alt={"Ảnh đánh giá của " + review.name}
                  loading="lazy"
                  decoding="async"
                  className="mt-4 max-h-56 w-full rounded-md border border-line object-cover"
                />
              )}
              <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                <img
                  src={avatarFallback(review.name)}
                  alt={review.name}
                  loading="lazy"
                  decoding="async"
                  className="h-10 w-10 rounded-full border border-line bg-soft"
                />
                <span>
                  <span className="block text-[14px] font-semibold text-ink">{review.name}</span>
                  {review.role && <span className="block text-[12.5px] text-muted">{review.role}</span>}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {hasMore && (
        <div className="mt-7 text-center">
          <button type="button" className="btn btn-outline" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? <Loader2 size={16} className="animate-spin" /> : null}
            Xem thêm đánh giá
          </button>
        </div>
      )}
    </div>
  );
}
