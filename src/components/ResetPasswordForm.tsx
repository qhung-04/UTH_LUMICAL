"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react";

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function ResetPasswordForm() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    const rawToken = fragment.get("token");
    setToken(rawToken && TOKEN_PATTERN.test(rawToken) ? rawToken : null);
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    setReady(true);
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;

    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(result?.message || "Chưa thể đặt lại mật khẩu. Vui lòng thử lại.");
      }

      setToken(null);
      setPassword("");
      setConfirmPassword("");
      router.replace("/dang-nhap?reset=success");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Chưa thể đặt lại mật khẩu. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  if (!ready) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted" role="status">
        <Loader2 size={15} className="animate-spin" />
        Đang kiểm tra liên kết…
      </p>
    );
  }

  if (!token) {
    return (
      <div className="space-y-5">
        <p className="flex items-start gap-2 border border-brand/35 bg-brand/6 px-3.5 py-2.5 text-sm text-brand" role="alert">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.
        </p>
        <Link href="/quen-mat-khau" className="btn btn-brand w-full">
          Yêu cầu liên kết mới
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label className="field-label" htmlFor="reset-password">
          Mật khẩu mới
        </label>
        <input
          id="reset-password"
          type="password"
          className="field"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={8}
          maxLength={128}
          autoComplete="new-password"
          required
        />
        <p className="mt-1.5 text-xs text-muted">Từ 8 đến 128 ký tự.</p>
      </div>

      <div>
        <label className="field-label" htmlFor="reset-confirm-password">
          Xác nhận mật khẩu mới
        </label>
        <input
          id="reset-confirm-password"
          type="password"
          className="field"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          minLength={8}
          maxLength={128}
          autoComplete="new-password"
          required
        />
      </div>

      {error && (
        <p className="flex items-start gap-2 border border-brand/35 bg-brand/6 px-3.5 py-2.5 text-sm text-brand" role="alert">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}

      <button type="submit" className="btn btn-brand w-full" disabled={loading}>
        {loading ? <Loader2 size={16} className="animate-spin" /> : null}
        Đặt mật khẩu mới
      </button>

      <Link href="/dang-nhap" className="flex items-center justify-center gap-2 text-sm text-muted hover:text-ink">
        <ArrowLeft size={14} />
        Quay lại đăng nhập
      </Link>
    </form>
  );
}
