import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Phone, Printer, ScanLine, User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { OrderTimeline } from "@/components/OrderTimeline";
import { OrderStatusControl } from "@/components/admin/OrderStatusControl";
import { formatDate, formatDateTime, formatPrice, woodLabel } from "@/lib/utils";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: true,
      template: true,
      project: { include: { months: { orderBy: { month: "asc" } }, specialDates: true } },
      events: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!order) notFound();

  const filledMonths = order.project.months.filter((month) => month.imageUrl).length;

  return (
    <div className="p-6 md:p-10">
      <Link href="/admin/orders" className="inline-flex items-center gap-2 spec text-muted hover:text-ink">
        <ArrowLeft size={13} />
        Danh sách đơn hàng
      </Link>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="eyebrow">Chi tiết đơn</p>
          <h1 className="mt-3 font-mono text-xl md:text-2xl">{order.code}</h1>
          <p className="mt-2 text-sm text-muted">
            {order.project.title} · đặt {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href={ "/admin/print/" + order.id} className="btn btn-dark btn-sm">
            <Printer size={14} />
            Xuất file in 300 DPI
          </Link>
          <Link href={ "/scan/" + order.project.shareToken} className="btn btn-ghost btn-sm">
            <ScanLine size={14} />
            Quét test QC
          </Link>
        </div>
      </div>

      <div className="mt-9 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-8">
          <div className="border border-line bg-white p-6 md:p-8 rounded-md">
            <p className="spec text-muted">Tiến độ</p>
            <div className="mt-6">
              <OrderTimeline
                status={order.status}
                events={order.events.map((event) => ({
                  status: event.status,
                  note: event.note,
                  createdAt: event.createdAt.toISOString(),
                }))}
              />
            </div>
          </div>

          <div className="border border-line bg-white p-6 rounded-md">
            <div className="flex items-center justify-between">
              <p className="spec text-muted">Nội dung bộ lịch</p>
              <span className="spec text-muted">{filledMonths}/12 tháng có ảnh</span>
            </div>
            <div className="mt-5 grid grid-cols-4 gap-2.5 sm:grid-cols-6 lg:grid-cols-12">
              {order.project.months.map((month) => (
                <div key={month.id} className="border border-line">
                  {month.imageUrl ? (
                    <img
                      src={month.imageUrl}
                      alt={ "Tháng " + month.month}
                      className="aspect-[3/4] w-full object-cover"
                    />
                  ) : (
                    <div className="grid aspect-[3/4] w-full place-items-center bg-soft spec text-muted">
                      {month.month}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-4 spec text-muted">
              {order.project.specialDates.length} ngày kỷ niệm đã đánh dấu · mã quét {order.project.shareToken}
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <OrderStatusControl orderId={order.id} status={order.status} paymentStatus={order.paymentStatus} />

          <div className="border border-line bg-white p-6 rounded-md">
            <p className="spec text-muted">Khách hàng</p>
            <p className="mt-4 flex items-center gap-2 font-semibold">
              <User size={14} className="text-muted" />
              {order.user.name}
            </p>
            <p className="mt-2 text-sm text-muted">{order.user.email}</p>
            <div className="mt-5 border-t border-line pt-5">
              <p className="spec text-muted">Giao đến</p>
              <p className="mt-3 font-semibold">{order.receiverName}</p>
              <p className="mt-2 flex items-start gap-2 text-sm text-muted">
                <Phone size={14} className="mt-0.5 shrink-0" />
                {order.receiverPhone}
              </p>
              <p className="mt-2 flex items-start gap-2 text-sm text-muted">
                <MapPin size={14} className="mt-0.5 shrink-0" />
                {order.address}
              </p>
              {order.note && <p className="mt-4 text-sm italic text-muted">“{order.note}”</p>}
            </div>
          </div>

          <div className="border border-line bg-white p-6 rounded-md">
            <p className="spec text-muted">Thanh toán</p>
            <div className="mt-4 space-y-2.5 text-sm">
              <Row label={order.template.name} value={formatPrice(order.unitPrice)} />
              <Row label={ "Đế " + woodLabel(order.woodBase)} value="đã gồm" />
              <Row label={ "Số lượng × " + order.quantity} value={formatPrice(order.unitPrice * order.quantity)} />
              <Row label="Vận chuyển" value={formatPrice(order.shippingFee)} />
              {order.discount > 0 && <Row label="Giảm giá" value={ "− " + formatPrice(order.discount)} />}
            </div>
            <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
              <span className="spec text-muted">Tổng</span>
              <span className="font-bold text-2xl">{formatPrice(order.total)}</span>
            </div>
            {order.paidAt && (
              <p className="mt-3 spec text-success">Đã nhận tiền lúc {formatDateTime(order.paidAt)}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="min-w-0 truncate text-muted">{label}</span>
      <span className="shrink-0 tabular-nums">{value}</span>
    </div>
  );
}
