"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { isSafeCanonicalBlogUrl } from "@/lib/blogShareValidation";

type ArticleShareButtonProps = {
  title: string;
  canonicalUrl: string;
  canonicalOrigin: string;
};

async function copyWithLegacyFallback(value: string) {
  try {
    if (typeof navigator.clipboard?.writeText === "function") {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Clipboard permissions can be unavailable even when the API exists.
  }

  let textarea: HTMLTextAreaElement | null = null;
  let activeElement: Element | null = null;
  try {
    activeElement = document.activeElement;
    textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.setAttribute("aria-hidden", "true");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);
    textarea.select();
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    textarea?.remove();
    if (activeElement instanceof HTMLElement) activeElement.focus();
  }
}

export function ArticleShareButton({ title, canonicalUrl, canonicalOrigin }: ArticleShareButtonProps) {
  const { language } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const validUrl = isSafeCanonicalBlogUrl(canonicalUrl, canonicalOrigin);
  const isEnglish = language === "en";

  async function handleShare() {
    if (!validUrl || busy) return;
    setBusy(true);
    setStatus("");

    try {
      if (typeof navigator.share === "function") {
        try {
          await navigator.share({ title, url: canonicalUrl });
          setStatus(isEnglish ? "Article shared" : "Đã chia sẻ bài viết");
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") return;
          // A native share failure can still fall back to copying the link.
        }
      }

      if (await copyWithLegacyFallback(canonicalUrl)) {
        setStatus(isEnglish ? "Link copied" : "Đã sao chép liên kết");
      } else {
        setStatus(isEnglish ? "Could not copy the link. Please try again." : "Không thể sao chép liên kết. Vui lòng thử lại.");
      }
    } catch {
      setStatus(isEnglish ? "Could not share the link. Please try again." : "Không thể chia sẻ liên kết. Vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-0 flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handleShare}
        disabled={!validUrl || busy}
        aria-label={isEnglish ? "Share" : "Chia sẻ"}
        title={isEnglish ? "Share" : "Chia sẻ"}
        className="btn btn-outline btn-sm min-h-11 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Share2 size={15} aria-hidden="true" />
        {isEnglish ? "Share" : "Chia sẻ"}
      </button>
      <p className="text-sm text-muted" role="status" aria-live="polite" aria-atomic="true">
        {status}
      </p>
    </div>
  );
}
