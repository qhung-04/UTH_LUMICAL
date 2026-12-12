import Link from "next/link";
import { ArrowRight, Banknote, Package, ScanLine, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ORDER_STATUS } from "@/lib/constants";
import { cx, formatDate, formatPrice, orderStatusLabel } from "@/lib/utils";
import { RevenueChart, type RevenuePoint } from "@/components/admin/RevenueChart";

export default async function AdminDashboardPage() {
  const [orders, users, projects, wishes, scans, recentOrders, pendingWishes] = await Promise.all([
    prisma.order.findMany(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.calendarProject.count(),
    prisma.wish.count(),
    prisma.scanLog.count(),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { user: true, project: true, template: true },
    }),
    prisma.wish.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { project: true },
    }),
  ]);

  const revenue = orders
    .filter((order) => order.paymentStatus === "PAID")
    .reduce((sum, order) => sum + order.total, 0);

  const statusCounts = ORDER_STATUS.map((status) => ({
    ...status,
    count: orders.filter((order) => order.status === status.value).length,
  }));

  const now = new Date();
  const revenuePoints: RevenuePoint[] = Array.from({ length: 12 }, (_, offset) => {
    const cursor = new Date(now.getFullYear(), now.getMonth() - (11 - offset), 1);
    const nextCursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
    const inRange = orders.filter(
      (order) =>
        order.paymentStatus === "PAID" && order.createdAt >= cursor && order.createdAt < nextCursor,
    );
    return {
      label: cursor.getMonth() + 1 + "/" + String(cursor.getFullYear()).slice(2),
      revenue: inRange.reduce((sum, order) => sum + order.total, 0),
      orders: inRange.length,
    };
  });

  const stats = [
    { label: "Doanh thu đã thu", value: formatPrice(revenue), icon: Banknote },
    { label: "Đơn hàng", value: String(orders.length), icon: Package },
    { label: "Khách hàng", value: String(users), icon: Users },
    { label: "Lượt quét AR", value: String(scans), icon: ScanLine },
  ];

  return (
    <div className="p-6 md:p-10">
      <p className="eyebrow">Tổng quan</p>
      <h1 className="mt-3 text-xl md:text-2xl">Xưởng đang chạy thế nào</h1>

      <div className="mt-9 grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6">
            <stat.icon size={17} className="text-muted" />
            <p className="mt-5 font-bold text-3xl leading-tight">{stat.value}</p>
            <p className="mt-1.5 spec text-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <RevenueChart points={revenuePoints} />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl">Đơn hàng gần đây</h2>
            <Link href="/admin/orders" className="spec text-muted hover:text-ink">
              Xem tất cả
              <ArrowRight size={11} className="ml-1 inline" />
            </Link>
          </div>

          <div className="mt-5 border border-line bg-white rounded-md">
            {recentOrders.map((order) => (
              <Link
                key={order.id}
                href={ "/admin/orders/" + order.id}
                className="flex items-center gap-4 border-b border-line px-5 py-4 transition-colors last:border-b-0 hover:bg-soft"
              >
                <span className="font-mono text-[13px]">{order.code}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{order.project.title}</span>
                  <span className="spec text-muted">
                    {order.user.name} · {formatDate(order.createdAt)}
                  </span>
                </span>
                <span
                  className={cx(
                    "badge shrink-0",
                    order.status === "DELIVERED" && "badge-success",
                    order.status === "CANCELLED" && "badge-brand",
                    !["DELIVERED", "CANCELLED"].includes(order.status) && "badge-outline",
                  )}
                >
                  {orderStatusLabel(order.status)}
                </span>
                <span className="hidden shrink-0 tabular-nums text-sm sm:block">{formatPrice(order.total)}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          <div>
            <h2 className="text-2xl">Đơn theo trạng thái</h2>
            <div className="mt-5 border border-line bg-white rounded-md">
              {statusCounts.map((status) => (
                <Link
                  key={status.value}
                  href={"/admin/orders?status=" + status.value}
                  className="flex items-center gap-4 border-b border-line px-5 py-3 transition-colors last:border-b-0 hover:bg-soft"
                >
                  <span className="flex-1 text-sm">{status.label}</span>
                  <span className="h-1 w-24 bg-soft">
                    <span
                      className="block h-full bg-ink"
                      style={{ width: (orders.length ? (status.count / orders.length) * 100 : 0) + "%" }}
                    />
                  </span>
                  <span className="w-6 text-right font-mono text-sm">{status.count}</span>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-2xl">Lời chúc chờ duyệt</h2>
              <Link href="/admin/wishes" className="spec text-muted hover:text-ink">
                Kiểm duyệt
              </Link>
            </div>

            {pendingWishes.length === 0 ? (
              <p className="mt-5 border border-dashed border-line px-5 py-8 text-center text-sm text-muted rounded-md">
                Không còn lời chúc nào chờ duyệt.
              </p>
            ) : (
              <div className="mt-5 space-y-3">
                {pendingWishes.map((wish) => (
                  <div key={wish.id} className="flex gap-3 border border-line bg-white p-4 rounded-md">
                    <img
                      src={wish.avatarUrl}
                      alt={wish.name}
                      className="h-10 w-10 shrink-0 rounded-full border border-line bg-soft"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{wish.name}</p>
                      <p className="line-clamp-2 text-[13px] text-muted">{wish.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border border-line bg-white p-5 rounded-md">
            <p className="spec text-muted">Khác</p>
            <div className="mt-4 space-y-2 text-sm">
              <p className="flex justify-between">
                <span className="text-muted">Bộ lịch đã tạo</span>
                <span className="font-mono">{projects}</span>
              </p>
              <p className="flex justify-between">
                <span className="text-muted">Tổng lời chúc</span>
                <span className="font-mono">{wishes}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
