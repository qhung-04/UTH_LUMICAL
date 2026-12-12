import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { currentUser } from "@/lib/auth";
import { AuthForm } from "@/components/AuthForm";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Đăng ký" };

const BENEFITS = [
  ["Studio 12 tháng", "Tải ảnh in, video kỷ niệm và ghi âm lời chúc cho từng tờ lịch."],
  ["Trang bìa Tarot và recap", "QR rút quẻ mỗi ngày ở bìa trước, video tổng hợp 12 tháng ở bìa sau."],
  ["Đổi nội dung sau khi in", "Thay video bất cứ lúc nào mà không phải in lại thẻ."],
];

export default async function RegisterPage() {
  const user = await currentUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/tai-khoan");

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-dark p-12 text-white lg:flex">
        <Logo tone="dark" subtitle="Lịch tương tác AR" />

        <div>
          <p className="spec text-star">Tạo tài khoản</p>
          <h1 className="mt-5 max-w-md text-4xl text-white">Mất hai phút để mở xưởng lịch của riêng bạn.</h1>
          <ul className="mt-9 max-w-md space-y-5">
            {BENEFITS.map(([title, body]) => (
              <li key={title} className="border-t border-white/12 pt-4">
                <p className="font-semibold text-white">{title}</p>
                <p className="mt-1 text-sm text-white/55">{body}</p>
              </li>
            ))}
          </ul>
        </div>

        <p className="spec text-white/35">Miễn phí tạo tài khoản · chỉ trả tiền khi đặt in</p>
      </div>

      <div className="flex items-center justify-center px-5 py-16 md:px-12">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <p className="eyebrow">Bắt đầu</p>
          <h2 className="mt-3 text-3xl">Tạo tài khoản</h2>
          <p className="mt-3 mb-8 text-sm text-muted">Chỉ cần email và mật khẩu là bạn vào Studio được ngay.</p>
          <AuthForm mode="register" />
        </div>
      </div>
    </main>
  );
}
