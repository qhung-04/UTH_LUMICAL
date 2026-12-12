"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Check, Loader2 } from "lucide-react";

type Notice = { kind: "success" | "error"; message: string } | null;

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setNotice(null);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(result?.message || "Chưa thể gửi yêu cầu. Vui lòng thử lại sau.");
      }
      setNotice({
        kind: "success",
        message:
          result?.data?.message ||
          "Nếu tài khoản tồn tại, hướng dẫn đặt lại mật khẩu sẽ được gửi đến email.",
      });
    } catch (error) {
      setNotice({
        kind: "error",
        message: error instanceof Error ? error.message : "Chưa thể gửi yêu cầu. Vui lòng thử lại sau.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label className="field-label" htmlFor="forgot-email">
          Email
        </label>
        <input
          id="forgot-email"
          type="email"
          className="field"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="ban@gmail.com"
          autoComplete="email"
          maxLength={254}
          required
        />
      </div>

      {notice && (
        <p
          className={
            notice.kind === "success"
              ? "flex items-start gap-2 border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700"
              : "flex items-start gap-2 border border-brand/35 bg-brand/6 px-3.5 py-2.5 text-sm text-brand"
          }
          role={notice.kind === "error" ? "alert" : "status"}
          aria-live="polite"
        >
          {notice.kind === "success" ? (
            <Check size={15} className="mt-0.5 shrink-0" />
          ) : (
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
          )}
          {notice.message}
        </p>
      )}

      <button type="submit" className="btn btn-brand w-full" disabled={loading}>
        {loading ? <Loader2 size={16} className="animate-spin" /> : null}
        Gửi hướng dẫn đặt lại mật khẩu
      </button>

      <Link href="/dang-nhap" className="flex items-center justify-center gap-2 text-sm text-muted hover:text-ink">
        <ArrowLeft size={14} />
        Quay lại đăng nhập
      </Link>
    </form>
  );
}
