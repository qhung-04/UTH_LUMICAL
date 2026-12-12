"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

type ArticleLikeButtonProps = {
  slug: string;
  initialCount: number;
  initialLiked: boolean;
  authenticated: boolean;
};

type LikeResponse = { success: true; data: { likeCount: number; liked: boolean } };

export function ArticleLikeButton({ slug, initialCount, initialLiked, authenticated }: ArticleLikeButtonProps) {
  const router = useRouter();
  const { language } = useLanguage();
  const [likeCount, setLikeCount] = useState(initialCount);
  const [liked, setLiked] = useState(initialLiked);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const pendingRef = useRef(false);
  const isEnglish = language === "en";
  const articlePath = `/blog/${slug}`;
  const loginHref = `/dang-nhap?next=${encodeURIComponent(articlePath)}`;

  async function toggleLike() {
    if (!authenticated) {
      router.push(loginHref);
      return;
    }
    if (pendingRef.current) return;

    pendingRef.current = true;
    setPending(true);
    setMessage("");
    const previousLiked = liked;
    const previousCount = likeCount;
    const nextLiked = !previousLiked;
    setLiked(nextLiked);
    setLikeCount(Math.max(0, previousCount + (nextLiked ? 1 : -1)));

    try {
      const response = await fetch(`/api/blog/posts/${encodeURIComponent(slug)}/like`, {
        method: nextLiked ? "PUT" : "DELETE",
        credentials: "same-origin",
      });
      const body = (await response.json().catch(() => null)) as LikeResponse | null;

      if (response.status === 401) {
        setLiked(previousLiked);
        setLikeCount(previousCount);
        router.push(loginHref);
        return;
      }
      if (!response.ok || !body?.success || !Number.isSafeInteger(body.data?.likeCount) || body.data.likeCount < 0 || typeof body.data.liked !== "boolean") {
        throw new Error(String(response.status));
      }

      setLiked(body.data.liked);
      setLikeCount(body.data.likeCount);
      setMessage(isEnglish ? (body.data.liked ? "You liked this article." : "Like removed.") : (body.data.liked ? "Bạn đã thích bài viết." : "Đã bỏ thích bài viết."));
    } catch (error) {
      setLiked(previousLiked);
      setLikeCount(previousCount);
      const status = error instanceof Error ? Number(error.message) : 0;
      if (status === 403) {
        setMessage(isEnglish ? "Your account cannot like this article right now." : "Tài khoản hiện không thể thích bài viết này.");
      } else if (status === 404) {
        setMessage(isEnglish ? "This article is no longer available." : "Bài viết này hiện không còn khả dụng.");
      } else if (status === 429) {
        setMessage(isEnglish ? "Too many changes. Please try again shortly." : "Bạn thao tác quá nhanh. Vui lòng thử lại sau.");
      } else {
        setMessage(isEnglish ? "Could not update your like. Please try again." : "Chưa thể cập nhật lượt thích. Vui lòng thử lại.");
      }
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }

  const label = isEnglish
    ? `${liked ? "Unlike" : "Like"} article, ${likeCount} ${likeCount === 1 ? "like" : "likes"}`
    : `${liked ? "Bỏ thích" : "Thích"} bài viết, ${likeCount} lượt thích`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={toggleLike}
        disabled={pending}
        aria-label={label}
        aria-pressed={liked}
        title={!authenticated ? (isEnglish ? "Sign in to like this article" : "Đăng nhập để thích bài viết") : label}
        className="btn btn-outline btn-sm min-h-11 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-wait disabled:opacity-60"
      >
        <Heart size={16} aria-hidden="true" className={liked ? "text-brand" : "text-ink"} fill={liked ? "currentColor" : "none"} />
        <span>{likeCount.toLocaleString(isEnglish ? "en-US" : "vi-VN")}</span>
      </button>
      <p role="status" aria-live="polite" aria-atomic="true" className="text-sm text-muted">
        {message}
      </p>
    </div>
  );
}
