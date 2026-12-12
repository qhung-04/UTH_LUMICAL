import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Lock, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ContributeForm } from "@/components/ContributeForm";
import { TemplateCover } from "@/components/TemplateCover";
import { Logo } from "@/components/Logo";
import { Reveal } from "@/components/Reveal";

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const project = await prisma.calendarProject.findUnique({ where: { contributeToken: token } });
  if (!project) return { title: "Liên kết không tồn tại" };
  return { title: "Gửi lời chúc · " + project.title };
}

export default async function ContributePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  const project = await prisma.calendarProject.findUnique({
    where: { contributeToken: token },
    include: {
      user: true,
      template: true,
      months: { where: { imageUrl: { not: null } }, orderBy: { month: "asc" }, take: 1 },
      wishes: { where: { status: "APPROVED" }, orderBy: { createdAt: "desc" }, take: 30 },
      _count: { select: { wishes: true } },
    },
  });

  if (!project) notFound();

  const coverMonth = project.months[0];
  const coverTemplate = { ...project.template, coverUrl: coverMonth?.imageUrl ?? project.template.coverUrl };

  return (
    <main className="min-h-screen bg-white">
      <header className="border-b border-line bg-dark text-white">
        <div className="container-x flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-md border border-white/15 px-3 py-1.5 text-[13px] text-white/80 transition-colors hover:border-white/40 hover:text-white"
            >
              <ArrowLeft size={15} />
              <span className="hidden sm:inline">Quay lại</span>
            </Link>
            <Logo tone="dark" size={32} showSubtitle={false} />
          </div>
          <span className="spec text-white/40">Cổng đóng góp lời chúc</span>
        </div>
      </header>

      <section className="border-b border-line bg-soft">
        <div className="container-x grid gap-10 py-12 md:py-16 lg:grid-cols-[1.4fr_300px] lg:items-center">
          <Reveal>
            <p className="eyebrow">Lời mời từ {project.user.name}</p>
            <h1 className="mt-4 max-w-3xl text-xl md:text-2xl">
              Gửi một lời chúc vào bộ lịch “{project.title}”.
            </h1>
            <p className="mt-6 max-w-2xl text-[16px] leading-relaxed text-muted">
              {project.contributeNote ||
                "Lời chúc của bạn sẽ được in vào bộ lịch và hiện lên khi người nhận hướng camera vào tờ lịch. Kèm ghi âm hoặc video thì càng đáng nhớ."}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <span className="flex items-center gap-2 spec text-muted">
                <Users size={13} />
                {project._count.wishes}/50 người đã gửi
              </span>
              <span className="flex items-center gap-2 spec text-muted">
                {project.template.name} · {project.year}
              </span>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="hidden lg:block">
            <div className="border border-line">
              <TemplateCover
                template={coverTemplate}
                month={coverMonth?.month ?? 1}
                year={project.year}
                caption={coverMonth?.caption}
                qrValue={(process.env.NEXT_PUBLIC_SITE_URL ?? "https://lichthietkelumical.com") + "/scan/" + project.shareToken}
              />
            </div>
            <p className="mt-3 spec text-muted">Bộ lịch bạn đang gửi lời chúc vào</p>
          </Reveal>
        </div>
      </section>

      <div className="container-x grid gap-10 py-14 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div>
          {project.contributeOpen ? (
            <ContributeForm token={token} projectTitle={project.title} />
          ) : (
            <div className="border border-line bg-white p-10 text-center rounded-md">
              <span className="mx-auto grid h-14 w-14 place-items-center border border-line text-brand">
                <Lock size={22} />
              </span>
              <h2 className="mt-6 text-2xl">Cổng đã đóng</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {project.user.name} đã ngừng nhận lời chúc cho bộ lịch này, có lẽ vì bản in đã gửi xưởng. Bạn có thể
                nhắn trực tiếp cho họ nhé.
              </p>
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-8 lg:self-start">
          <p className="spec text-muted">Những người đã gửi</p>
          {project.wishes.length === 0 ? (
            <p className="mt-5 border border-dashed border-line px-5 py-10 text-center text-sm text-muted rounded-md">
              Bạn là người đầu tiên. Viết gì đó thật riêng nhé.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {project.wishes.map((wish) => (
                <div key={wish.id} className="border border-line bg-white p-5 rounded-md">
                  <div className="flex items-center gap-3">
                    <img
                      src={wish.avatarUrl}
                      alt={wish.name}
                      className="h-10 w-10 rounded-full border border-line bg-soft"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[14px]">{wish.name}</p>
                      {wish.relation && <p className="spec text-muted">{wish.relation}</p>}
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-3 font-bold text-[14px] italic leading-relaxed text-ink/80">
                    “{wish.message}”
                  </p>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
