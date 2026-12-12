import { formatPrice } from "@/lib/utils";

export type RevenuePoint = {
  label: string;
  revenue: number;
  orders: number;
};

export function RevenueChart({ points }: { points: RevenuePoint[] }) {
  const max = Math.max(...points.map((point) => point.revenue), 1);
  const total = points.reduce((sum, point) => sum + point.revenue, 0);
  const totalOrders = points.reduce((sum, point) => sum + point.orders, 0);

  return (
    <div className="rounded-md border border-line bg-white p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="spec text-muted">Doanh thu 12 tháng gần nhất</p>
          <p className="mt-2 text-[26px] font-bold leading-none text-ink">{formatPrice(total)}</p>
        </div>
        <p className="shrink-0 text-[13px] text-muted">{totalOrders} đơn đã thanh toán</p>
      </div>

      <div className="mt-7 flex h-44 items-stretch gap-1.5" role="img" aria-label="Biểu đồ cột doanh thu theo tháng">
        {points.map((point) => {
          const height = Math.round((point.revenue / max) * 88);
          const empty = point.revenue === 0;
          return (
            <div key={point.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
              <span className="text-[10px] font-semibold tabular-nums text-muted">
                {point.revenue > 0 ? Math.round(point.revenue / 1000) + "k" : ""}
              </span>
              <span
                className={empty ? "w-full shrink-0 rounded-t-[3px] bg-line" : "w-full shrink-0 rounded-t-[3px] bg-brand/85"}
                style={{ height: (empty ? 1.5 : Math.max(height, 4)) + "%" }}
                title={point.label + ": " + formatPrice(point.revenue) + " · " + point.orders + " đơn"}
              />
              <span className="w-full truncate text-center text-[10.5px] text-muted">{point.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
