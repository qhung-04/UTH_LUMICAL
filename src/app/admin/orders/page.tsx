import Link from "next/link";
import { OrderRow } from "@/components/admin/OrderRow";
import { prisma } from "@/lib/prisma";
import { ORDER_STATUS } from "@/lib/constants";
import { cx, formatDate, formatPrice, orderStatusLabel, paymentStatusLabel } from "@/lib/utils";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;

  const orders = await prisma.order.findMany({
    where: params.status ? { status: params.status } : undefined,
    orderBy: { createdAt: "desc" },
    include: { user: true, project: true, template: true },
  });

  const total = await prisma.order.count();

  return (
    <div className="p-6 md:p-10">
      <p className="eyebrow">Quản lý đơn hàng</p>
      <h1 className="mt-3 text-xl md:text-2xl">Đơn hàng ({orders.length})</h1>

      <div className="mt-7 flex flex-wrap gap-2">
        <Link href="/admin/orders" className={cx("chip", !params.status && "chip-active")}>
          Tất cả <span className="ml-1 opacity-60">{total}</span>
        </Link>
        {ORDER_STATUS.map((status) => (
          <Link
            key={status.value}
            href={ "/admin/orders?status=" + status.value}
            className={cx("chip", params.status === status.value && "chip-active")}
          >
            {status.label}
          </Link>
        ))}
      </div>

      <div className="mt-7 overflow-x-auto border border-line bg-white rounded-md">
        <table className="w-full min-w-[860px] text-left">
          <thead>
            <tr className="border-b border-line bg-soft">
              {["Mã đơn", "Bộ lịch", "Khách hàng", "SL", "Trạng thái", "Thanh toán", "Tổng tiền", "Ngày đặt"].map(
                (header) => (
                  <th key={header} className="px-4 py-3 spec text-muted">
                    {header}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <OrderRow key={order.id} orderId={order.id}>
                <td className="px-4 py-3">
                  <span className="font-mono text-[13px]">{order.code}</span>
                </td>
                <td className="max-w-[220px] truncate px-4 py-3 text-sm">{order.project.title}</td>
                <td className="px-4 py-3 text-sm">
                  <span className="block whitespace-nowrap">{order.user.name}</span>
                  <span className="spec text-muted">{order.receiverPhone}</span>
                </td>
                <td className="px-4 py-3 font-mono text-sm">{order.quantity}</td>
                <td className="px-4 py-3">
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
                </td>
                <td className="spec whitespace-nowrap px-4 py-3 text-muted">{paymentStatusLabel(order.paymentStatus)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm tabular-nums">{formatPrice(order.total)}</td>
                <td className="spec whitespace-nowrap px-4 py-3 text-muted">{formatDate(order.createdAt)}</td>
              </OrderRow>
            ))}
          </tbody>
        </table>

        {orders.length === 0 && (
          <p className="px-5 py-14 text-center text-sm text-muted">Không có đơn nào ở trạng thái này.</p>
        )}
      </div>
    </div>
  );
}
