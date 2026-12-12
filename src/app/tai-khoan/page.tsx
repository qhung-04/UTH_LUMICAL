import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, Heart, ImageIcon, Package, ScanLine, Bell } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Reveal } from "@/components/Reveal";
import { cx, formatDate, formatPrice, orderStatusLabel, paymentStatusLabel } from "@/lib/utils";

export const metadata: Metadata = { title: "Tài khoản của tôi" };

export default async function AccountPage() {
  const user = await currentUser();
  if (!user) redirect("/dang-nhap?next=/tai-khoan");

  const [projects, orders, reactions, scanCount] = await Promise.all([
    prisma.calendarProject.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      include: { template: true, months: true },
    }),
    prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: { template: true, project: true },
    }),
    prisma.reaction.findMany({
      where: { project: { userId: user.id } },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { project: true },
    }),
    prisma.scanLog.count({ where: { project: { userId: user.id } } }),
  ]);

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  const stats = [
    { label: "Bộ lịch đang có", value: projects.length, icon: ImageIcon },
    { label: "Đơn hàng", value: orders.length, icon: Package },
    { label: "Lượt quét lịch", value: scanCount, icon: ScanLine },
  ];

  return (
    <>
      <SiteHeader user={{ id: user.id, name: user.name, role: user.role }} />

      <main className="pb-24">
        <section className="border-b border-line bg-soft">
          <div className="container-x py-12 md:py-16">
            <Reveal>
              <p className="eyebrow">Tài khoản</p>
              <h1 className="mt-4 text-xl md:text-2xl">Chào {user.name}.</h1>
              <p className="mt-4 text-[15px] text-muted">{user.email}</p>
            </Reveal>

            <div className="mt-10 grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-3">
              {stats.map((stat) => (
                <div key={stat.label} className="bg-white p-6">
                  <stat.icon size={17} className="text-muted" />
                  <p className="mt-5 font-bold text-4xl">{stat.value}</p>
                  <p className="mt-1 spec text-muted">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {notifications.length > 0 && (
          <section className="container-x pt-10">
            <h2 className="text-xl md:text-2xl">Thông báo mới</h2>
            <div className="mt-4 space-y-3">
              {notifications.map((item) => (
                <div key={item.id} className="card flex items-start gap-3 p-4">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
                    <Bell size={15} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-semibold text-ink">{item.title}</p>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-muted">{item.body}</p>
                    <p className="mt-1.5 text-[12.5px] text-muted">{formatDate(item.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section id="bo-lich" className="container-x scroll-mt-[186px] py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-xl md:text-2xl">Bộ lịch của bạn</h2>
            <Link href="/tuy-chinh" className="btn btn-outline btn-sm">
              Tạo bộ lịch mới
              <ArrowRight size={14} />
            </Link>
          </div>

          {projects.length === 0 ? (
            <p className="mt-8 border border-dashed border-line px-5 py-14 text-center text-sm text-muted rounded-md">
              Bạn chưa có bộ lịch nào. Bắt đầu từ thư viện mẫu nhé.
            </p>
          ) : (
            <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => {
                const filled = project.months.filter((month) => month.imageUrl).length;
                return (
                  <div key={project.id} className="flex flex-col border border-line bg-white p-5 rounded-md">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-bold text-xl leading-tight">{project.title}</p>
                        <p className="mt-1 spec text-muted">
                          {project.template.name} · {project.year}
                        </p>
                      </div>
                      <span
                        className={cx(
                          "badge shrink-0",
                          project.status === "ORDERED" ? "badge-success" : "badge-outline",
                        )}
                      >
                        {project.status === "ORDERED" ? "Đã đặt in" : "Bản nháp"}
                      </span>
                    </div>

                    <div className="mt-5 h-1 w-full bg-soft">
                      <div className="h-full bg-brand" style={{ width: (filled / 12) * 100 + "%" }} />
                    </div>
                    <div className="mt-2.5 flex justify-between spec text-muted">
                      <span>{filled}/12 tháng có ảnh</span>
                      <span>Sửa lần cuối {formatDate(project.updatedAt)}</span>
                    </div>

                    <p className="mt-3 spec text-muted">
                      Mã PIN cập nhật từ xa: <span className="font-mono text-ink">{project.managePin}</span>
                    </p>

                    <div className="mt-4 flex flex-1 items-end gap-2 border-t border-line pt-4">
                      <Link href={ "/custom-calendar/" + project.id} className="btn btn-ghost btn-sm flex-1">
                        Mở Studio
                      </Link>
                      <Link href={ "/manage/" + project.manageToken} className="btn btn-ghost btn-sm" title="Cập nhật nội dung từ xa">
                        PIN
                      </Link>
                      <Link href={ "/scan/" + project.shareToken} className="btn btn-ghost btn-sm" title="Trang quét AR">
                        <ScanLine size={13} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="container-x border-t border-line py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-xl md:text-2xl">Đơn hàng</h2>
            <span className="spec text-muted">{orders.length} đơn</span>
          </div>

          {orders.length === 0 ? (
            <p className="mt-8 border border-dashed border-line px-5 py-14 text-center text-sm text-muted rounded-md">
              Chưa có đơn nào. Dựng xong bộ lịch thì bấm “Xem trước 3D và đặt in”.
            </p>
          ) : (
            <div className="mt-7 border border-line">
              <div className="hidden grid-cols-[130px_1fr_120px_150px_120px] gap-4 border-b border-line bg-soft px-5 py-3 spec text-muted md:grid">
                <span>Mã đơn</span>
                <span>Bộ lịch</span>
                <span>Số lượng</span>
                <span>Trạng thái</span>
                <span className="text-right">Tổng tiền</span>
              </div>

              {orders.map((order) => (
                <Link
                  key={order.id}
                  href={ "/tai-khoan/don-hang/" + order.code}
                  className="grid gap-2 border-b border-line px-5 py-4 transition-colors last:border-b-0 hover:bg-soft md:grid-cols-[130px_1fr_120px_150px_120px] md:items-center md:gap-4"
                >
                  <span className="font-mono text-sm">{order.code}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{order.project.title}</span>
                    <span className="spec text-muted">
                      {order.template.name} · đặt {formatDate(order.createdAt)}
                    </span>
                  </span>
                  <span className="spec text-muted">{order.quantity} bộ</span>
                  <span>
                    <span
                      className={cx(
                        "badge",
                        order.status === "DELIVERED" && "badge-success",
                        order.status === "CANCELLED" && "badge-brand",
                        !["DELIVERED", "CANCELLED"].includes(order.status) && "badge-outline",
                      )}
                    >
                      {orderStatusLabel(order.status)}
                    </span>
                    <span className="ml-2 spec text-muted">{paymentStatusLabel(order.paymentStatus)}</span>
                  </span>
                  <span className="tabular-nums md:text-right">{formatPrice(order.total)}</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {reactions.length > 0 && (
          <section className="container-x border-t border-line py-14">
            <h2 className="text-xl md:text-2xl">Ai đó vừa thả tim</h2>
            <p className="mt-2 text-sm text-muted">Người nhận bấm nút tim khi quét lịch của bạn.</p>

            <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {reactions.map((reaction) => (
                <div key={reaction.id} className="flex items-center gap-3 border border-line bg-white px-4 py-3.5 rounded-md">
                  <Heart size={16} className="shrink-0 text-brand" fill="currentColor" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{reaction.project.title}</p>
                    <p className="spec text-muted">
                      Tháng {reaction.month} · {formatDate(reaction.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </>
  );
}
