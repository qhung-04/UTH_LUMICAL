"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";

export function AuthForm({ mode, redirectTo }: { mode: "login" |"register"; redirectTo?: string }) {
  const router = useRouter();
  const isLogin = mode === "login";
  const [values, setValues] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update(key: keyof typeof values, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
    const payload = isLogin
      ? { email: values.email, password: values.password }
      : { name: values.name, email: values.email, phone: values.phone, password: values.password };

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();

    if (!response.ok) {
      setError(result.message || "Không thể tiếp tục, vui lòng thử lại");
      setLoading(false);
      return;
    }

    router.refresh();
    router.push(redirectTo || (result.data?.role === "ADMIN" ? "/admin" : "/tai-khoan"));
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      {!isLogin && (
        <div>
          <label className="field-label" htmlFor="name">
            Họ và tên
          </label>
          <input
            id="name"
            className="field"
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="Họ và tên của bạn"
            required
          />
        </div>
      )}

      <div>
        <label className="field-label" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          className="field"
          value={values.email}
          onChange={(event) => update("email", event.target.value)}
          placeholder="ban@gmail.com"
          required
        />
      </div>

      {!isLogin && (
        <div>
          <label className="field-label" htmlFor="phone">
            Số điện thoại
          </label>
          <input
            id="phone"
            className="field"
            value={values.phone}
            onChange={(event) => update("phone", event.target.value)}
            placeholder="0905 123 456"
          />
        </div>
      )}

      <div>
        <div className="flex items-center justify-between gap-3">
          <label className="field-label" htmlFor="password">
            Mật khẩu
          </label>
          {isLogin && (
            <Link href="/quen-mat-khau" className="text-xs font-semibold text-brand hover:underline">
              Quên mật khẩu?
            </Link>
          )}
        </div>
        <input
          id="password"
          type="password"
          className="field"
          value={values.password}
          onChange={(event) => update("password", event.target.value)}
          placeholder={isLogin ? "Nhập mật khẩu" : "Từ 8 đến 128 ký tự"}
          minLength={isLogin ? undefined : 8}
          maxLength={isLogin ? undefined : 128}
          required
        />
      </div>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-2 border border-brand/35 bg-brand/6 px-3.5 py-2.5 text-sm text-brand"
          role="alert"
        >
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          {error}
        </motion.p>
      )}

      <button type="submit" className="btn btn-brand w-full" disabled={loading}>
        {loading ? <Loader2 size={16} className="animate-spin" /> : null}
        {isLogin ? "Đăng nhập" : "Tạo tài khoản"}
        {!loading && <ArrowRight size={15} />}
      </button>

      <p className="text-center text-sm text-muted">
        {isLogin ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
        <Link href={isLogin ? "/dang-ky" : "/dang-nhap"} className="link-underline font-semibold text-ink">
          {isLogin ? "Đăng ký ngay" : "Đăng nhập"}
        </Link>
      </p>

    </form>
  );
}
