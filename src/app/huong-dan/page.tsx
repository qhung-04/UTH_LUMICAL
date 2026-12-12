import type { Metadata } from "next";
import { currentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GuideContent } from "@/components/GuideContent";

export const metadata: Metadata = {
  title: "Hướng dẫn làm lịch để bàn có video AR từng bước",
  alternates: { canonical: "/huong-dan" },
  description:
    "Hướng dẫn LumiCal hoạt động thế nào: ba bước nhanh và sáu bước chi tiết để tự dựng bộ lịch để bàn tương tác thực tế tăng cường. Có bản tiếng Việt và tiếng Anh.",
};

export default async function HuongDanPage() {
  const user = await currentUser();

  return (
    <>
      <SiteHeader user={user ? { id: user.id, name: user.name, role: user.role } : null} />
      <GuideContent />
      <SiteFooter />
    </>
  );
}
