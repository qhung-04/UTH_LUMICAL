"use client";

import { FormEvent, useId, useState } from "react";
import { ArrowRight } from "lucide-react";

type SubmissionState =
  | { kind: "idle"; message: "" }
  | { kind: "success" | "error"; message: string };

type NewsletterResponse = {
  success?: boolean;
  data?: { message?: string };
  message?: string;
};

export function NewsletterForm() {
  const messageId = useId();
  const [submitting, setSubmitting] = useState(false);
  const [state, setState] = useState<SubmissionState>({ kind: "idle", message: "" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    setSubmitting(true);
    setState({ kind: "idle", message: "" });

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(fields.get("email") ?? ""),
          website: String(fields.get("website") ?? ""),
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as NewsletterResponse;

      if (!response.ok || !payload.success) {
        setState({
          kind: "error",
          message: payload.message || "Chưa thể đăng ký lúc này. Vui lòng thử lại sau.",
        });
        return;
      }

      form.reset();
      setState({
        kind: "success",
        message: payload.data?.message || "Vui lòng kiểm tra hộp thư để xác nhận đăng ký.",
      });
    } catch {
      setState({ kind: "error", message: "Không thể kết nối. Vui lòng kiểm tra mạng và thử lại." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="relative mx-auto mt-7 max-w-md" onSubmit={submit} aria-describedby={messageId}>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="newsletter-website">Website</label>
        <input id="newsletter-website" type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Địa chỉ email
        </label>
        <input
          id="newsletter-email"
          type="email"
          name="email"
          required
          maxLength={254}
          autoComplete="email"
          inputMode="email"
          placeholder="Nhập địa chỉ email của bạn"
          aria-invalid={state.kind === "error"}
          className="flex-1 rounded-md border border-line bg-white px-4 py-2.5 text-sm text-ink outline-none focus:border-brand"
        />
        <button type="submit" className="btn btn-brand" disabled={submitting}>
          {submitting ? "Đang đăng ký…" : "Đăng ký"}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p
        id={messageId}
        className={
          "mt-2 min-h-5 text-left text-[13px] " +
          (state.kind === "success" ? "text-success" : state.kind === "error" ? "text-brand" : "text-muted")
        }
        role={state.kind === "error" ? "alert" : "status"}
        aria-live="polite"
      >
        {state.message}
      </p>
    </form>
  );
}
