import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, MapPin, Phone, ScanLine } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { OrderTimeline } from "@/components/OrderTimeline";
import { PayNowButton } from "@/components/PayNowButton";
import { cx, formatDate, formatPrice, orderStatusLabel, paymentStatusLabel, woodLabel } from "@/lib/utils";
import { getBankConfig } from "@/lib/payment";

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  return { title: "Đơn hàng " + code };
}

export default async function OrderDetailPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const user = await currentUser();
  if (!user) redirect("/dang-nhap?next=/tai-khoan/don-hang/" + code);

  const order = await prisma.order.findUnique({
    where: { code },
    include: {
      template: true,
      project: { include: { months: { orderBy: { month: "asc" } } } },
      events: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!order) notFound();
  if (order.userId !== user.id && user.role !== "ADMIN") notFound();

  const previewMonths = order.project.months.filter((month) => month.imageUrl).slice(0, 6);

  return (
    <>
      <SiteHeader user={{ id: user.id, name: user.name, role: user.role }} />

      <main className="pb-24">
        <div className="container-x pt-8">
          <Link href="/tai-khoan" className="inline-flex items-center gap-2 spec text-muted hover:text-ink">
            <ArrowLeft size={13} />
            Về trang tài khoản
          </Link>
        </div>

        <section className="container-x py-8">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="eyebrow">Đơn hàng</p>
              <h1 className="mt-3 font-mono text-xl md:text-2xl">{order.code}</h1>
              <p className="mt-3 text-sm text-muted">
                Đặt ngày {formatDate(order.createdAt)} · {order.project.title}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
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
              <span
                className={cx(
                  "badge",
                  order.paymentStatus === "PAID" ? "badge-success" : "badge-outline",
                )}
              >
                {paymentStatusLabel(order.paymentStatus)}
              </span>
            </div>
          </div>
        </section>

        <section className="container-x grid gap-10 lg:grid-cols-[1fr_400px] lg:gap-14">
          <div>
            <h2 className="text-2xl">Tiến độ đơn hàng</h2>
            <div className="mt-7 border border-line bg-white p-6 md:p-8 rounded-md">
              <OrderTimeline
                status={order.status}
                events={order.events.map((event) => ({
                  status: event.status,
                  note: event.note,
                  createdAt: event.createdAt.toISOString(),
                }))}
              />
            </div>

            {previewMonths.length > 0 && (
              <>
                <h2 className="mt-12 text-2xl">Nội dung bộ lịch</h2>
                <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {previewMonths.map((month) => (
                    <img
                      key={month.id}
                      src={month.imageUrl ?? ""}
                      alt={ "Tháng " + month.month}
                      className="aspect-[3/4] w-full border border-line object-cover"
                    />
                  ))}
                </div>
                <Link href={ "/scan/" + order.project.shareToken} className="btn btn-outline mt-6">
                  <ScanLine size={15} />
                  Mở chế độ quét AR
                </Link>
              </>
            )}
          </div>

          <aside className="space-y-6">
            <div className="border border-line bg-white p-6 rounded-md">
              <p className="spec text-muted">Chi tiết thanh toán</p>
              <div className="mt-5 space-y-2.5 text-sm">
                <Row label={order.template.name} value={formatPrice(order.unitPrice)} />
                <Row label={ "Đế " + woodLabel(order.woodBase)} value="đã gồm" />
                <Row label={ "Số lượng × " + order.quantity} value={formatPrice(order.unitPrice * order.quantity)} />
                <Row label="Phí vận chuyển" value={formatPrice(order.shippingFee)} />
                {order.discount > 0 && <Row label="Giảm giá số lượng" value={ "− " + formatPrice(order.discount)} />}
              </div>
              <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
                <span className="spec text-muted">Tổng cộng</span>
                <span className="font-bold text-3xl">{formatPrice(order.total)}</span>
              </div>

              {order.paymentStatus === "UNPAID" && order.status !== "CANCELLED" && (
                <PayNowButton orderId={order.id} code={order.code} total={order.total} bank={getBankConfig()} />
              )}
            </div>

            <div className="border border-line bg-white p-6 rounded-md">
              <p className="spec text-muted">Giao đến</p>
              <p className="mt-4 font-semibold">{order.receiverName}</p>
              <p className="mt-2 flex items-start gap-2 text-sm text-muted">
                <Phone size={14} className="mt-0.5 shrink-0" />
                {order.receiverPhone}
              </p>
              <p className="mt-2 flex items-start gap-2 text-sm text-muted">
                <MapPin size={14} className="mt-0.5 shrink-0" />
                {order.address}
              </p>
              {order.note && (
                <p className="mt-4 border-t border-line pt-4 text-sm italic text-muted">“{order.note}”</p>
              )}
            </div>
          </aside>
        </section>
      </main>

      <SiteFooter />
    </>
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
