import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/ForgotPasswordForm";
import { LanguageSwitch } from "@/components/LanguageProvider";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = {
  title: "Quên mật khẩu",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-soft px-5 py-16">
      <LanguageSwitch className="absolute right-5 top-5" />
      <section className="card w-full max-w-md p-6 sm:p-9" aria-labelledby="forgot-password-title">
        <Logo className="justify-center" />
        <p className="eyebrow mt-8 text-center">Bảo mật tài khoản</p>
        <h1 id="forgot-password-title" className="mt-3 text-center text-2xl sm:text-3xl">
          Quên mật khẩu?
        </h1>
        <p className="mb-8 mt-3 text-center text-sm leading-relaxed text-muted">
          Nhập email đã đăng ký. Nếu tài khoản tồn tại, chúng tôi sẽ gửi liên kết đặt lại mật khẩu.
        </p>
        <ForgotPasswordForm />
      </section>
    </main>
  );
}
