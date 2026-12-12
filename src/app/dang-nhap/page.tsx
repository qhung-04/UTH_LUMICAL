import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { currentUser } from "@/lib/auth";
import { AuthForm } from "@/components/AuthForm";
import { Logo } from "@/components/Logo";
import { ScanLine } from "lucide-react";

export const metadata: Metadata = { title: "Đăng nhập" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; reset?: string }>;
}) {
  const user = await currentUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/tai-khoan");
  const params = await searchParams;

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-dark p-12 text-white lg:flex">
        <Logo tone="dark" subtitle="Lịch tương tác AR" />

        <div>
          <p className="spec text-star">Đăng nhập</p>
          <h1 className="mt-5 max-w-md text-4xl text-white">
            Studio của bạn vẫn giữ nguyên 12 tờ lịch đang dựng dở.
          </h1>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-white/55">
            Đăng nhập để tiếp tục dựng lịch, duyệt lời chúc mọi người gửi về, theo dõi đơn hàng và đổi nội dung AR sau
            khi lịch đã in.
          </p>
        </div>

        <Link href="/artivive" className="flex items-center gap-2 spec text-white/45 hover:text-white">
          <ScanLine size={13} />
          Chưa có tài khoản? Quét thử bộ lịch mẫu
        </Link>
      </div>

      <div className="flex items-center justify-center px-5 py-16 md:px-12">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <p className="eyebrow">Chào mừng trở lại</p>
          <h2 className="mt-3 text-3xl">Đăng nhập</h2>
          <p className="mt-3 mb-8 text-sm text-muted">Nhập email và mật khẩu bạn đã đăng ký.</p>
          {params.reset === "success" && (
            <p className="mb-5 border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700" role="status">
              Đã đặt lại mật khẩu. Vui lòng đăng nhập bằng mật khẩu mới.
            </p>
          )}
          <AuthForm mode="login" redirectTo={params.next} />
        </div>
      </div>
    </main>
  );
}
