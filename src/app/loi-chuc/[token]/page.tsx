import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ScanLine, Send } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AvatarWall } from "@/components/AvatarWall";
import { Logo } from "@/components/Logo";
import { Reveal } from "@/components/Reveal";

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const project = await prisma.calendarProject.findUnique({ where: { shareToken: token } });
  if (!project) return { title: "Không tìm thấy bảng lời chúc" };
  return { title: "Bảng lời chúc · " + project.title };
}

export default async function WishBoardPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  const project = await prisma.calendarProject.findUnique({
    where: { shareToken: token },
    include: {
      user: true,
      template: true,
      wishes: { where: { status: "APPROVED" }, orderBy: { createdAt: "asc" } },
    },
  });

  if (!project) notFound();

  return (
    <main className="min-h-screen bg-dark text-white">
      <header className="border-b border-white/10">
        <div className="container-x flex h-16 items-center justify-between">
          <Logo tone="dark" size={32} showSubtitle={false} />
          <Link href={ "/scan/" + project.shareToken} className="btn btn-ghost btn-sm border-white/25 text-white">
            <ScanLine size={14} />
            Mở chế độ quét
          </Link>
        </div>
      </header>

      <section className="container-x py-16 md:py-24">
        <Reveal>
          <p className="spec text-star">Bảng lời chúc</p>
          <h1 className="mt-5 max-w-3xl text-4xl text-white md:text-3xl">{project.title}</h1>
          <p className="mt-6 max-w-2xl text-[16px] leading-relaxed text-white/60">
            {project.wishes.length} người đã gửi lời chúc vào bộ lịch của {project.user.name}. Chạm vào từng avatar để
            đọc lời họ viết.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-14 border border-white/12 p-6 md:p-10">
            <AvatarWall
              people={project.wishes.map((wish) => ({
                id: wish.id,
                name: wish.name,
                relation: wish.relation,
                avatarUrl: wish.avatarUrl,
                message: wish.message,
                mediaType: wish.mediaType,
              }))}
              dark
            />
          </div>
        </Reveal>

        {project.contributeOpen && (
          <Reveal delay={0.15}>
            <div className="mt-10 flex flex-wrap items-center justify-between gap-5 border border-white/12 p-6">
              <p className="text-[15px] text-white/70">Bạn cũng muốn gửi một lời chúc vào bộ lịch này?</p>
              <Link href={ "/contribute/" + project.contributeToken} className="btn btn-brand btn-sm">
                <Send size={14} />
                Gửi lời chúc
              </Link>
            </div>
          </Reveal>
        )}
      </section>
    </main>
  );
}
