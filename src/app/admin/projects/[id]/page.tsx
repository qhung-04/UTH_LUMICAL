import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Heart, Link2, ScanLine, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ArTargetManager } from "@/components/admin/ArTargetManager";
import { formatDate, formatPrice, orderStatusLabel, woodLabel } from "@/lib/utils";

export default async function AdminProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const project = await prisma.calendarProject.findUnique({
    where: { id },
    include: {
      user: true,
      template: true,
      months: { orderBy: { month: "asc" } },
      specialDates: true,
      orders: { orderBy: { createdAt: "desc" } },
      _count: { select: { wishes: true, scanLogs: true, reactions: true } },
    },
  });

  if (!project) notFound();

  const monthMap = new Map(project.months.map((month) => [month.month, month]));
  const months = Array.from({ length: 12 }, (_, index) => {
    const month = monthMap.get(index + 1);
    return {
      month: index + 1,
      imageUrl: month?.imageUrl ?? null,
      targetUrl: month?.targetUrl ?? null,
    };
  });

  const stats = [
    { label: "Lời chúc", value: project._count.wishes, icon: Users },
    { label: "Lượt quét", value: project._count.scanLogs, icon: ScanLine },
    { label: "Lượt thả tim", value: project._count.reactions, icon: Heart },
  ];

  return (
    <div className="p-6 md:p-10">
      <Link href="/admin/projects" className="inline-flex items-center gap-2 spec text-muted hover:text-ink">
        <ArrowLeft size={13} />
        Danh sách bộ lịch
      </Link>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="eyebrow">Bộ lịch</p>
          <h1 className="mt-3 text-xl md:text-2xl">{project.title}</h1>
          <p className="mt-2 text-sm text-muted">
            {project.user.name} · {project.template.name} · {project.year} · đế {woodLabel(project.woodBase)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href={ "/loi-chuc/" + project.shareToken} className="btn btn-ghost btn-sm">
            <Link2 size={14} />
            Bảng lời chúc
          </Link>
          <Link href={ "/scan/" + project.shareToken} className="btn btn-dark btn-sm">
            <ScanLine size={14} />
            Mở trang quét
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-5">
            <stat.icon size={16} className="text-muted" />
            <p className="mt-4 font-bold text-3xl">{stat.value}</p>
            <p className="mt-1 spec text-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      {project.orders.length > 0 && (
        <div className="mt-10">
          <h2 className="text-2xl">Đơn hàng của bộ lịch này</h2>
          <div className="mt-5 border border-line bg-white rounded-md">
            {project.orders.map((order) => (
              <Link
                key={order.id}
                href={ "/admin/orders/" + order.id}
                className="flex flex-wrap items-center gap-4 border-b border-line px-5 py-4 last:border-b-0 hover:bg-soft"
              >
                <span className="font-mono text-[13px]">{order.code}</span>
                <span className="spec text-muted">{order.quantity} bộ</span>
                <span className="spec text-muted">{orderStatusLabel(order.status)}</span>
                <span className="ml-auto tabular-nums text-sm">{formatPrice(order.total)}</span>
                <span className="spec text-muted">{formatDate(order.createdAt)}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-12 border-t border-line pt-10">
        <ArTargetManager projectId={project.id} shareToken={project.shareToken} months={months} />
      </div>
    </div>
  );
}
