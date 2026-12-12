import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ManagePortal } from "@/components/ManagePortal";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Cập nhật nội dung từ xa" };

export default async function ManagePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const project = await prisma.calendarProject.findUnique({ where: { manageToken: token } });
  if (!project) notFound();

  return (
    <main className="min-h-screen bg-white">
      <header className="border-b border-line bg-dark text-white">
        <div className="container-x flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link
              href="/tai-khoan"
              className="flex items-center gap-1.5 rounded-md border border-white/15 px-3 py-1.5 text-[13px] text-white/80 transition-colors hover:border-white/40 hover:text-white"
            >
              <span aria-hidden>←</span>
              <span className="hidden sm:inline">Quay lại</span>
            </Link>
            <Logo tone="dark" size={32} showSubtitle={false} />
          </div>
          <span className="spec text-white/40">Cập nhật nội dung từ xa</span>
        </div>
      </header>

      <div className="container-x py-14 md:py-20">
        <ManagePortal token={token} />
      </div>
    </main>
  );
}
