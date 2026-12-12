import { TemplateCover, type CoverTemplate } from "@/components/TemplateCover";
import { cx } from "@/lib/utils";

type MockupProps = {
  template: CoverTemplate;
  productLine: string;
  month?: number;
  year?: number;
  compact?: boolean;
  className?: string;
};

function SpiralRings({ count = 9 }: { count?: number }) {
  return (
    <span className="pointer-events-none absolute -top-[7px] left-[10%] right-[10%] flex justify-between" aria-hidden>
      {Array.from({ length: count }).map((_, index) => (
        <span
          key={index}
          className="block h-[13px] w-[6px] rounded-full border border-black/25"
          style={{ background: "linear-gradient(180deg,#d8d3ca,#8d8880)" }}
        />
      ))}
    </span>
  );
}

export function ProductMockup({ template, productLine, month = 1, year, compact = true, className }: MockupProps) {
  const sheet = (
    <TemplateCover template={template} month={month} year={year} compact={compact} maxWidth="100%" />
  );

  if (productLine === "DESK_FLIP") {
    return (
      <div className={cx("flex h-full w-full items-end justify-center px-2 pb-2", className)}>
        <span className="relative w-full max-w-[190px]">
          <SpiralRings />
          <span className="block overflow-hidden rounded-[6px] border border-black/10 shadow-[0_6px_14px_rgba(0,0,0,0.16)]">
            {sheet}
          </span>
          <span
            className="absolute -bottom-[9px] left-1/2 h-[10px] w-[78%] -translate-x-1/2 rounded-b-[4px]"
            style={{ background: "linear-gradient(180deg,#a58b6d,#7d6549)" }}
            aria-hidden
          />
        </span>
      </div>
    );
  }

  if (productLine === "BLOC") {
    return (
      <div className={cx("flex h-full w-full items-end justify-center px-2 pb-2", className)}>
        <span
          className="relative flex w-full max-w-[170px] flex-col items-center rounded-[8px] px-2 pb-2 pt-3"
          style={{ background: "linear-gradient(180deg,#7a6650,#5d4c3a)" }}
        >
          <span className="mb-2 h-[5px] w-[70%] rounded-full bg-white/25" aria-hidden />
          <span className="block w-full overflow-hidden rounded-[4px] border-b-[6px] border-white/85 bg-white shadow-[0_4px_10px_rgba(0,0,0,0.25)]">
            {sheet}
          </span>
        </span>
      </div>
    );
  }

  if (productLine === "WALL_POSTER" || productLine === "WALL_7SHEET") {
    return (
      <div className={cx("flex h-full w-full items-start justify-center px-2 pt-3", className)}>
        <span className="relative w-full max-w-[180px]">
          <span
            className="absolute -top-[9px] left-1/2 h-[5px] w-[104%] -translate-x-1/2 rounded-full"
            style={{ background: "linear-gradient(180deg,#cfc7bb,#8d8780)" }}
            aria-hidden
          />
          <span
            className="absolute -top-[26px] left-[28%] h-[20px] w-px origin-bottom rotate-[16deg] bg-black/25"
            aria-hidden
          />
          <span
            className="absolute -top-[26px] right-[28%] h-[20px] w-px origin-bottom -rotate-[16deg] bg-black/25"
            aria-hidden
          />
          <span className="block overflow-hidden rounded-[5px] border border-black/10 shadow-[0_8px_16px_rgba(0,0,0,0.18)]">
            {sheet}
          </span>
        </span>
      </div>
    );
  }

  if (productLine === "MINI_STAND" || productLine === "POCKET") {
    const width = productLine === "POCKET" ? "max-w-[118px]" : "max-w-[140px]";
    return (
      <div className={cx("flex h-full w-full items-end justify-center px-2 pb-3", className)}>
        <span className={cx("relative w-full", width)}>
          <span className="block overflow-hidden rounded-[6px] border border-black/10 shadow-[0_6px_12px_rgba(0,0,0,0.16)]">
            {sheet}
          </span>
          <span
            className="absolute -bottom-[7px] left-1/2 h-[7px] w-[86%] -translate-x-1/2 rounded-[3px]"
            style={{ background: "linear-gradient(180deg,#b79772,#8d7355)" }}
            aria-hidden
          />
        </span>
      </div>
    );
  }

  return (
    <div className={cx("flex h-full w-full items-end justify-center px-2 pb-2", className)}>
      <span className="relative w-full max-w-[168px]">
        <span
          className="absolute -left-[9px] top-[6%] h-[92%] w-[7px] rounded-[3px]"
          style={{ background: "linear-gradient(180deg,#c09a70,#8a6c4c)" }}
          aria-hidden
        />
        <span
          className="absolute -right-[9px] top-[6%] h-[92%] w-[7px] rounded-[3px]"
          style={{ background: "linear-gradient(180deg,#c09a70,#8a6c4c)" }}
          aria-hidden
        />
        <span
          className="absolute -top-[6px] left-1/2 h-[6px] w-[118%] -translate-x-1/2 rounded-full"
          style={{ background: "linear-gradient(180deg,#d5cec4,#8f8880)" }}
          aria-hidden
        />
        <span className="block overflow-hidden rounded-[5px] border border-black/10 shadow-[0_6px_14px_rgba(0,0,0,0.18)]">
          {sheet}
        </span>
        <span
          className="absolute -bottom-[10px] left-1/2 h-[11px] w-[128%] -translate-x-1/2 rounded-[4px]"
          style={{ background: "linear-gradient(180deg,#b0885f,#7d6142)" }}
          aria-hidden
        />
      </span>
    </div>
  );
}
