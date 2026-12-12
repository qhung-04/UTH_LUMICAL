import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { currentUser } from "@/lib/auth";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminAccountMenu } from "@/components/admin/AdminAccountMenu";

export const metadata: Metadata = { title: "Bảng quản trị" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (!user) redirect("/dang-nhap?next=/admin");
  if (user.role !== "ADMIN") redirect("/tai-khoan");

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <AdminNav name={user.name} />
      <main className="min-w-0 flex-1 bg-white">{children}</main>
      <AdminAccountMenu name={user.name} email={user.email} />
    </div>
  );
}
