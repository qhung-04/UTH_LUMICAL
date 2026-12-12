import type { Metadata } from "next";
import { LanguageSwitch } from "@/components/LanguageProvider";
import { Logo } from "@/components/Logo";
import { ResetPasswordForm } from "@/components/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Đặt lại mật khẩu",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-soft px-5 py-16">
      <LanguageSwitch className="absolute right-5 top-5" />
      <section className="card w-full max-w-md p-6 sm:p-9" aria-labelledby="reset-password-title">
        <Logo className="justify-center" />
        <p className="eyebrow mt-8 text-center">Bảo mật tài khoản</p>
        <h1 id="reset-password-title" className="mt-3 text-center text-2xl sm:text-3xl">
          Đặt lại mật khẩu
        </h1>
        <p className="mb-8 mt-3 text-center text-sm leading-relaxed text-muted">
          Chọn mật khẩu mới cho tài khoản LumiCal của bạn.
        </p>
        <ResetPasswordForm />
      </section>
    </main>
  );
}
