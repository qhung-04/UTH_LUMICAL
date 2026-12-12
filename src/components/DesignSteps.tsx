import { Check } from "lucide-react";
import { DESIGN_STEPS } from "@/lib/constants";
import { cx } from "@/lib/utils";

export function DesignSteps({ current }: { current: number }) {
  return (
    <ol className="flex flex-wrap items-stretch gap-2 md:flex-nowrap">
      {DESIGN_STEPS.map((item) => {
        const done = item.step < current;
        const active = item.step === current;
        return (
          <li
            key={item.step}
            className={cx(
              "flex min-w-[132px] flex-1 items-start gap-2.5 rounded-md border px-3 py-2.5 transition-colors",
              active && "border-brand bg-brand-soft",
              done && "border-line bg-white",
              !active && !done && "border-line bg-white/60",
            )}
            aria-current={active ? "step" : undefined}
          >
            <span
              className={cx(
                "grid h-6 w-6 shrink-0 place-items-center rounded-full text-[12px] font-bold",
                active && "bg-brand text-white",
                done && "bg-success text-white",
                !active && !done && "bg-soft text-muted",
              )}
            >
              {done ? <Check size={13} /> : item.step}
            </span>
            <span className="min-w-0">
              <span className={cx("block text-[13px] font-semibold leading-tight", active ? "text-brand" : "text-ink")}>
                {item.title}
              </span>
              <span className="mt-0.5 hidden text-[11.5px] leading-snug text-muted lg:block">{item.detail}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
