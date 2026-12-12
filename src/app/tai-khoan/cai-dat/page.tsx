import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { SettingsForm } from "@/components/SettingsForm";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "Cài đặt tài khoản" };

export default async function AccountSettingsPage() {
  const user = await currentUser();
  if (!user) redirect("/dang-nhap?next=" + encodeURIComponent("/tai-khoan/cai-dat"));

  return (
    <>
      <SiteHeader user={{ id: user.id, name: user.name, role: user.role }} />

      <main className="pb-24">
        <section className="border-b border-line bg-soft">
          <div className="container-x py-12 md:py-16">
            <Link href="/tai-khoan" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
              <ArrowLeft size={15} />
              Về trang tài khoản
            </Link>
            <p className="eyebrow mt-8">Tài khoản</p>
            <h1 className="mt-4 text-2xl md:text-3xl">Cài đặt</h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
              Cập nhật thông tin liên hệ và bảo vệ tài khoản của bạn.
            </p>
          </div>
        </section>

        <section className="container-x py-10 md:py-14">
          <SettingsForm email={user.email} name={user.name} phone={user.phone ?? ""} />
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
