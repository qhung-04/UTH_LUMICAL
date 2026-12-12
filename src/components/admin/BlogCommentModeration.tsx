"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Loader2, Trash2, X } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

type Status = "PENDING" | "APPROVED" | "REJECTED";
type AdminComment = {
  id: string;
  body: string;
  status: Status;
  moderationNote: string | null;
  moderatedBy: string | null;
  moderatedAt: string | null;
  createdAt: string;
  authorName: string;
  authorEmail: string;
  postTitle: string;
  postSlug: string;
};

const FILTERS: Array<{ status: Status; label: string }> = [
  { status: "PENDING", label: "Chờ duyệt" },
  { status: "APPROVED", label: "Đã duyệt" },
  { status: "REJECTED", label: "Từ chối" },
];

export function BlogCommentModeration() {
  const [status, setStatus] = useState<Status>("PENDING");
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async (nextCursor?: string, append = false) => {
    setLoading(true);
    setError("");
    try {
      const query = new URLSearchParams({ status, limit: "25" });
      if (nextCursor) query.set("cursor", nextCursor);
      const response = await fetch(`/api/admin/blog/comments?${query}`, { cache: "no-store" });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success || !result.data) throw new Error("LOAD_COMMENTS");
      const incoming = result.data.comments as AdminComment[];
      setComments((previous) => append
        ? [...previous, ...incoming.filter((comment) => !previous.some((item) => item.id === comment.id))]
        : incoming);
      setCursor(result.data.nextCursor as string | null);
    } catch {
      setError("Không thể tải danh sách bình luận. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    void load();
  }, [load]);

  async function moderate(comment: AdminComment, action: "APPROVE" | "REJECT") {
    setBusyId(comment.id);
    setError("");
    try {
      const response = await fetch(`/api/admin/blog/comments/${encodeURIComponent(comment.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) throw new Error("MODERATION_FAILED");
      const updatedStatus: Status = action === "APPROVE" ? "APPROVED" : "REJECTED";
      if (status === updatedStatus) {
        setComments((previous) => previous.map((item) => item.id === comment.id ? { ...item, status: updatedStatus } : item));
      } else {
        setComments((previous) => previous.filter((item) => item.id !== comment.id));
      }
    } catch {
      setError("Không thể cập nhật trạng thái bình luận.");
    } finally {
      setBusyId("");
    }
  }

  async function remove(comment: AdminComment) {
    if (!window.confirm("Xóa bình luận này? Thao tác không thể hoàn tác.")) return;
    setBusyId(comment.id);
    setError("");
    try {
      const response = await fetch(`/api/admin/blog/comments/${encodeURIComponent(comment.id)}`, { method: "DELETE" });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) throw new Error("DELETE_FAILED");
      setComments((previous) => previous.filter((item) => item.id !== comment.id));
    } catch {
      setError("Không thể xóa bình luận.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <section aria-label="Quản lý bình luận">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Lọc trạng thái bình luận">
        {FILTERS.map((filter) => (
          <button
            key={filter.status}
            type="button"
            role="tab"
            aria-selected={status === filter.status}
            onClick={() => setStatus(filter.status)}
            className={`chip ${status === filter.status ? "chip-active" : ""}`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-5 text-sm text-danger">{error}</p>}
      {loading ? (
        <p className="mt-8 text-sm text-muted">Đang tải bình luận…</p>
      ) : comments.length === 0 ? (
        <p className="mt-8 rounded-md border border-dashed border-line px-5 py-12 text-center text-sm text-muted">Không có bình luận trong mục này.</p>
      ) : (
        <div className="mt-6 space-y-4" aria-busy={busyId !== ""}>
          {comments.map((comment) => (
            <article key={comment.id} className="rounded-md border border-line bg-white p-4 md:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{comment.authorName}</p>
                  <p className="mt-0.5 break-all text-xs text-muted">{comment.authorEmail}</p>
                  <p className="mt-2 text-sm text-body">Bài viết: <span className="font-medium">{comment.postTitle}</span></p>
                </div>
                <time dateTime={comment.createdAt} className="shrink-0 text-xs text-muted">{formatDateTime(comment.createdAt)}</time>
              </div>
              <p className="mt-4 whitespace-pre-wrap break-words rounded-md bg-soft p-3 text-sm leading-relaxed text-body">{comment.body}</p>
              {comment.moderationNote && <p className="mt-2 text-xs text-muted">Ghi chú kiểm duyệt: {comment.moderationNote}</p>}
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                {comment.status !== "APPROVED" && (
                  <button type="button" onClick={() => void moderate(comment, "APPROVE")} disabled={busyId === comment.id} className="btn btn-success btn-sm">
                    {busyId === comment.id ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                    Duyệt
                  </button>
                )}
                {comment.status !== "REJECTED" && (
                  <button type="button" onClick={() => void moderate(comment, "REJECT")} disabled={busyId === comment.id} className="btn btn-ghost btn-sm">
                    <X size={14} />
                    Từ chối
                  </button>
                )}
                <button type="button" onClick={() => void remove(comment)} disabled={busyId === comment.id} className="btn btn-ghost btn-sm text-danger">
                  <Trash2 size={14} />
                  Xóa
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {cursor && !loading && <button type="button" onClick={() => void load(cursor, true)} className="btn btn-outline btn-sm mt-5">Tải thêm</button>}
    </section>
  );
}
