import { Check, X } from "lucide-react";
import { ORDER_STATUS } from "@/lib/constants";
import { cx, formatDateTime, orderStatusIndex } from "@/lib/utils";

export type TimelineEvent = { status: string; note: string | null; createdAt: string };

export function OrderTimeline({ status, events }: { status: string; events: TimelineEvent[] }) {
  if (status === "CANCELLED") {
    return (
      <div className="border border-brand/35 bg-brand/6 p-6">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-white">
            <X size={16} />
          </span>
          <div>
            <p className="font-semibold text-brand">Đơn hàng đã hủy</p>
            <p className="spec text-muted">
              {formatDateTime(events.find((event) => event.status === "CANCELLED")?.createdAt)}
            </p>
          </div>
        </div>
        {events.find((event) => event.status === "CANCELLED")?.note && (
          <p className="mt-4 text-sm text-muted">{events.find((event) => event.status === "CANCELLED")?.note}</p>
        )}
      </div>
    );
  }

  const currentIndex = orderStatusIndex(status);
  const steps = ORDER_STATUS.filter((item) => item.value !== "CANCELLED");

  return (
    <ol className="relative">
      {steps.map((step, index) => {
        const done = index <= currentIndex;
        const isCurrent = index === currentIndex;
        const event = events.find((item) => item.status === step.value);

        return (
          <li key={step.value} className="relative flex gap-5 pb-8 last:pb-0">
            {index < steps.length - 1 && (
              <span
                className={cx("absolute left-[15px] top-8 bottom-0 w-px", done ? "bg-success" : "bg-line")}
                aria-hidden
              />
            )}

            <span
              className={cx(
                "relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 transition-colors",
                done ? "border-success bg-success text-white" : "border-line bg-white text-muted",
              )}
            >
              {done ? <Check size={14} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
            </span>

            <div className="min-w-0 flex-1 pt-1">
              <div className="flex flex-wrap items-baseline gap-x-3">
                <p className={cx("font-semibold", isCurrent && "text-success")}>{step.label}</p>
                {event && <span className="spec text-muted">{formatDateTime(event.createdAt)}</span>}
                {isCurrent && <span className="badge badge-success">Hiện tại</span>}
              </div>
              <p className="mt-1 text-sm text-muted">{event?.note || step.description}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
