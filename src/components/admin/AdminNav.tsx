"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, FileImage, LayoutGrid, LogOut, MessageCircle, MessageSquareHeart, Newspaper, Package, Users } from "lucide-react";
import { cx } from "@/lib/utils";
import { Logo } from "@/components/Logo";

const LINKS = [
  { href: "/admin", label: "Tổng quan", icon: BarChart3 },
  { href: "/admin/orders", label: "Đơn hàng", icon: Package },
  { href: "/admin/projects", label: "Bộ lịch", icon: FileImage },
  { href: "/admin/wishes", label: "Lời chúc", icon: MessageSquareHeart },
  { href: "/admin/customers", label: "Khách hàng", icon: Users },
  { href: "/admin/templates", label: "Mẫu lịch", icon: LayoutGrid },
  { href: "/admin/posts", label: "Bài viết", icon: Newspaper },
  { href: "/admin/comments", label: "Bình luận", icon: MessageCircle },
];

export function AdminNav({ name }: { name: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <aside className="no-print border-b border-white/10 bg-dark text-white lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between p-5 lg:block">
        <Logo tone="dark" size={32} subtitle="Bảng quản trị" />
      </div>

      <nav className="flex gap-1 overflow-x-auto no-scrollbar px-3 pb-3 lg:mt-4 lg:flex-col lg:overflow-visible lg:px-3">
        {LINKS.map((link) => {
          const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cx(
                "flex shrink-0 items-center gap-2.5 px-3.5 py-2.5 text-[13px] font-medium transition-colors",
                active ? "bg-white/10 text-white" : "text-white/55 hover:text-white",
              )}
            >
              <link.icon size={15} />
              {link.label}
            </Link>
          );
        })}
      </nav>

    </aside>
  );
}
