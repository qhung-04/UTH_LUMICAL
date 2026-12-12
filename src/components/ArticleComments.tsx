"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "@/components/LanguageProvider";
import { formatDateTime } from "@/lib/utils";

const MAX_LENGTH = 1_000;

type PublicComment = { id: string; displayName: string; body: string; createdAt: string };
type OwnComment = { id: string; body: string; status: "PENDING" | "APPROVED" | "REJECTED"; createdAt: string };
type Page<T> = { comments: T[]; nextCursor: string | null };

type ApiResponse<T> = { success: boolean; data?: T; code?: string; message?: string };

async function readResponse<T>(response: Response) {
  return (await response.json().catch(() => null)) as ApiResponse<T> | null;
}

export function ArticleComments({ slug, authenticated }: { slug: string; authenticated: boolean }) {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const articlePath = `/blog/${slug}`;
  const loginHref = `/dang-nhap?next=${encodeURIComponent(articlePath)}`;
  const endpoint = `/api/blog/posts/${encodeURIComponent(slug)}/comments`;
  const [comments, setComments] = useState<PublicComment[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [myComments, setMyComments] = useState<OwnComment[]>([]);
  const [myNextCursor, setMyNextCursor] = useState<string | null>(null);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [commentToDelete, setCommentToDelete] = useState<string | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const deletePendingRef = useRef(false);
  const deleteTriggerRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const cancelRef = useRef<HTMLButtonElement | null>(null);
  const commentsHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const dialogTitleId = useId();
  const dialogDescriptionId = useId();
  const mineEndpoint = `${endpoint}/mine`;

  useEffect(() => {
    if (!commentToDelete) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancelRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        if (!deletePendingRef.current) {
          setCommentToDelete(null);
          setDeleteError("");
        }
        return;
      }
      if (event.key !== "Tab") return;
      if (deletePendingRef.current) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }
      const buttons = Array.from(dialogRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []);
      if (!buttons.length) return;
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (!dialogRef.current?.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (deleteTriggerRef.current?.isConnected) deleteTriggerRef.current.focus();
      else commentsHeadingRef.current?.focus();
    };
  }, [commentToDelete]);

  const loadPublic = useCallback(async (cursor?: string, append = false) => {
    const query = new URLSearchParams({ limit: "20" });
    if (cursor) query.set("cursor", cursor);
    const response = await fetch(`${endpoint}?${query}`, { cache: "no-store" });
    const result = await readResponse<Page<PublicComment>>(response);
    if (!response.ok || !result?.success || !result.data) throw new Error("LOAD_COMMENTS");
    setComments((previous) => append
      ? [...previous, ...result.data!.comments.filter((comment) => !previous.some((item) => item.id === comment.id))]
      : result.data!.comments);
    setNextCursor(result.data.nextCursor);
  }, [endpoint]);

  const loadMine = useCallback(async (cursor?: string, append = false) => {
    if (!authenticated) return;
    const query = new URLSearchParams({ limit: "20" });
    if (cursor) query.set("cursor", cursor);
    const response = await fetch(`${mineEndpoint}?${query}`, { cache: "no-store" });
    const result = await readResponse<Page<OwnComment>>(response);
    if (!response.ok || !result?.success || !result.data) throw new Error("LOAD_MY_COMMENTS");
    setMyComments((previous) => append
      ? [...previous, ...result.data!.comments.filter((comment) => !previous.some((item) => item.id === comment.id))]
      : result.data!.comments);
    setMyNextCursor(result.data.nextCursor);
  }, [authenticated, mineEndpoint]);

  const reload = useCallback(async () => {
    setError("");
    setLoading(true);
    const results = await Promise.allSettled([loadPublic(), loadMine()]);
    if (results.some((result) => result.status === "rejected")) {
      setError(isEnglish ? "Comments could not be loaded. Please try again." : "Không thể tải bình luận. Vui lòng thử lại.");
    }
    setLoading(false);
  }, [isEnglish, loadMine, loadPublic]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const ownIds = useMemo(() => new Set(myComments.map((comment) => comment.id)), [myComments]);
  const publicIds = useMemo(() => new Set(comments.map((comment) => comment.id)), [comments]);
  const manageableComments = myComments.filter((comment) => comment.status !== "APPROVED" || !publicIds.has(comment.id));

  async function loadMorePublic() {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      await loadPublic(nextCursor, true);
    } catch {
      setError(isEnglish ? "More comments could not be loaded." : "Không thể tải thêm bình luận.");
    } finally {
      setLoadingMore(false);
    }
  }

  async function loadMoreMine() {
    if (!myNextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      await loadMine(myNextCursor, true);
    } catch {
      setError(isEnglish ? "Your comments could not be loaded." : "Không thể tải thêm bình luận của bạn.");
    } finally {
      setLoadingMore(false);
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ body }),
      });
      const result = await readResponse<{ id: string; status: string }>(response);
      if (response.status === 401) {
        window.location.assign(loginHref);
        return;
      }
      if (!response.ok || !result?.success) {
        if (response.status === 429) throw new Error("RATE_LIMITED");
        if (response.status === 422) throw new Error("INVALID_COMMENT");
        throw new Error("SUBMIT_COMMENT");
      }
      setBody("");
      setMessage(isEnglish ? "Your comment is awaiting moderation." : "Bình luận của bạn đang chờ duyệt.");
      try {
        await loadMine();
      } catch {
        setError(isEnglish
          ? "Your comment was submitted, but your submissions could not be refreshed."
          : "BÃ¬nh luáº­n Ä‘Ã£ gá»­i nhÆ°ng khÃ´ng thá»ƒ táº£i láº¡i danh sÃ¡ch cá»§a báº¡n.");
      }
    } catch (cause) {
      const reason = cause instanceof Error ? cause.message : "";
      setError(reason === "RATE_LIMITED"
        ? (isEnglish ? "Please wait before submitting another comment." : "Vui lòng chờ trước khi gửi bình luận tiếp theo.")
        : reason === "INVALID_COMMENT"
          ? (isEnglish ? "Enter a comment between 3 and 1,000 characters." : "Bình luận cần từ 3 đến 1.000 ký tự.")
          : (isEnglish ? "Your comment could not be submitted. Please try again." : "Không thể gửi bình luận. Vui lòng thử lại."));
    } finally {
      setSending(false);
    }
  }

  function openDeleteDialog(id: string, trigger: HTMLButtonElement) {
    if (deletePendingRef.current) return;
    deleteTriggerRef.current = trigger;
    setError("");
    setDeleteError("");
    setCommentToDelete(id);
  }

  function closeDeleteDialog() {
    if (deletePendingRef.current) return;
    setCommentToDelete(null);
    setDeleteError("");
  }

  async function deleteOwnComment() {
    if (!commentToDelete || deletePendingRef.current) return;
    const id = commentToDelete;
    deletePendingRef.current = true;
    setDeletePending(true);
    setDeleteError("");
    setError("");
    dialogRef.current?.focus();
    try {
      const response = await fetch(`/api/blog/comments/${encodeURIComponent(id)}`, { method: "DELETE", credentials: "same-origin" });
      const result = await readResponse<{ deleted: boolean }>(response);
      if (!response.ok || !result?.success) throw new Error("DELETE_COMMENT");
      setMyComments((previous) => previous.filter((comment) => comment.id !== id));
      setComments((previous) => previous.filter((comment) => comment.id !== id));
      setCommentToDelete(null);
    } catch {
      setDeleteError(isEnglish ? "The comment could not be deleted. Please try again." : "Không thể xóa bình luận. Vui lòng thử lại.");
      cancelRef.current?.focus();
    } finally {
      deletePendingRef.current = false;
      setDeletePending(false);
    }
  }

  const statusLabel = (status: OwnComment["status"]) => {
    if (status === "PENDING") return isEnglish ? "Awaiting moderation" : "Chờ duyệt";
    if (status === "REJECTED") return isEnglish ? "Not approved" : "Chưa được duyệt";
    return isEnglish ? "Approved" : "Đã duyệt";
  };

  return (
    <section id="comments" className="mt-10 border-t border-line pt-8 md:mt-12 md:pt-10" aria-labelledby="comments-heading">
      <div className="max-w-3xl">
        <h2 id="comments-heading" ref={commentsHeadingRef} tabIndex={-1} className="text-xl font-semibold text-ink">{isEnglish ? "Comments" : "Bình luận"}</h2>

        {authenticated ? (
          <form onSubmit={submit} className="mt-5 rounded-md border border-line bg-white p-4 md:p-5">
            <label htmlFor={`comment-body-${slug}`} className="mb-2 block text-sm font-medium text-ink">
              {isEnglish ? "Write a comment" : "Viết bình luận"}
            </label>
            <textarea
              id={`comment-body-${slug}`}
              value={body}
              onChange={(event) => setBody(event.target.value.slice(0, MAX_LENGTH))}
              maxLength={MAX_LENGTH}
              rows={4}
              className="field min-h-28 resize-y whitespace-pre-wrap"
              aria-describedby={`comment-count-${slug}`}
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span id={`comment-count-${slug}`} className="text-xs text-muted">{body.length} / {MAX_LENGTH}</span>
              <button type="submit" className="btn btn-brand btn-sm" disabled={sending || body.trim().replace(/\s/g, "").length < 3}>
                {sending ? (isEnglish ? "Sending…" : "Đang gửi…") : (isEnglish ? "Submit comment" : "Gửi bình luận")}
              </button>
            </div>
            <p role="status" aria-live="polite" className="mt-3 text-sm text-success">{message}</p>
            {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
          </form>
        ) : (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-soft p-4">
            <p className="text-sm text-body">{isEnglish ? "Sign in to join the conversation." : "Đăng nhập để gửi bình luận."}</p>
            <Link href={loginHref} className="btn btn-outline btn-sm">{isEnglish ? "Sign in to comment" : "Đăng nhập để bình luận"}</Link>
          </div>
        )}

        {authenticated && (manageableComments.length > 0 || myNextCursor) && (
          <div className="mt-6">
            <h3 className="text-sm font-semibold text-ink">{isEnglish ? "Your submissions" : "Bình luận của bạn"}</h3>
            <ul aria-label={isEnglish ? "Your comments" : "Bình luận của bạn"} className="mt-3 space-y-3">
              {manageableComments.map((comment) => (
                <li key={comment.id} className="rounded-md border border-line bg-soft/50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                    <span>{statusLabel(comment.status)}</span>
                    <time dateTime={comment.createdAt}>{formatDateTime(comment.createdAt)}</time>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-body">{comment.body}</p>
                  <button type="button" onClick={(event) => openDeleteDialog(comment.id, event.currentTarget)} className="mt-3 text-xs text-danger underline underline-offset-2">
                    {isEnglish ? "Delete my comment" : "Xóa bình luận"}
                  </button>
                </li>
              ))}
            </ul>
            {myNextCursor && <button type="button" onClick={() => void loadMoreMine()} disabled={loadingMore} className="btn btn-ghost btn-sm mt-3">{isEnglish ? "Load more of my comments" : "Tải thêm bình luận của tôi"}</button>}
          </div>
        )}

        <div className="mt-7" aria-live="polite" aria-busy={loading}>
          {loading ? (
            <p className="text-sm text-muted">{isEnglish ? "Loading comments…" : "Đang tải bình luận…"}</p>
          ) : comments.length === 0 ? (
            <p className="rounded-md border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
              {isEnglish ? "No approved comments yet." : "Chưa có bình luận được duyệt."}
            </p>
          ) : (
            <ul aria-label={isEnglish ? "Approved comments" : "Bình luận đã duyệt"} className="space-y-4">
              {comments.map((comment) => (
                <li key={comment.id} className="rounded-md border border-line bg-white p-4 md:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-ink">{comment.displayName}</p>
                    <time dateTime={comment.createdAt} className="text-xs text-muted">{formatDateTime(comment.createdAt)}</time>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-body">{comment.body}</p>
                  {ownIds.has(comment.id) && (
                    <button type="button" onClick={(event) => openDeleteDialog(comment.id, event.currentTarget)} className="mt-3 text-xs text-danger underline underline-offset-2">
                      {isEnglish ? "Delete my comment" : "Xóa bình luận"}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
          {nextCursor && <button type="button" onClick={() => void loadMorePublic()} disabled={loadingMore} className="btn btn-outline btn-sm mt-5">{loadingMore ? (isEnglish ? "Loading…" : "Đang tải…") : (isEnglish ? "Load more comments" : "Tải thêm bình luận")}</button>}
        </div>
        {error && !authenticated && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
      </div>
      {commentToDelete && createPortal(
        <div className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-black/55 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) closeDeleteDialog(); }}>
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={dialogTitleId}
            aria-describedby={dialogDescriptionId}
            aria-busy={deletePending}
            tabIndex={-1}
            className="w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-md border border-line bg-white p-5 shadow-card sm:p-6"
          >
            <h3 id={dialogTitleId} className="text-xl font-semibold text-ink">{isEnglish ? "Delete comment?" : "Xóa bình luận?"}</h3>
            <p id={dialogDescriptionId} className="mt-3 text-sm leading-relaxed text-body">
              {isEnglish ? "This comment will be permanently deleted and cannot be restored." : "Bình luận này sẽ bị xóa và không thể khôi phục."}
            </p>
            {deleteError && <p role="alert" className="mt-4 text-sm text-[var(--article-color-danger)]">{deleteError}</p>}
            <p role="status" className="sr-only">{deletePending ? (isEnglish ? "Deleting…" : "Đang xóa…") : ""}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button ref={cancelRef} type="button" onClick={closeDeleteDialog} disabled={deletePending} className="btn btn-outline min-h-11">
                {isEnglish ? "Cancel" : "Hủy"}
              </button>
              <button type="button" onClick={() => void deleteOwnComment()} disabled={deletePending} className="btn btn-brand min-h-11">
                {deletePending ? (isEnglish ? "Deleting…" : "Đang xóa…") : (isEnglish ? "Delete comment" : "Xóa bình luận")}
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </section>
  );
}
