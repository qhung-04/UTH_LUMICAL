import { FONT_FAMILIES, MONTH_LABELS, ORIENTATIONS, WEEKDAY_LABELS } from "@/lib/constants";
import { buildMonthDays, dayCanChi, monthEvents, solarToLunar, yearCanChi } from "@/lib/lunar";
import { cx } from "@/lib/utils";

export type CalendarCardProps = {
  month: number;
  year: number;
  imageUrl?: string | null;
  secondImageUrl?: string | null;
  thirdImageUrl?: string | null;
  fourthImageUrl?: string | null;
  caption?: string | null;
  accentColor?: string;
  paperColor?: string;
  templateName?: string;
  highlightDays?: number[];
  layout?: string;
  orientation?: string;
  showLunar?: boolean;
  fontFamily?: string;
  numeralStyle?: string;
  accentColor2?: string | null;
  className?: string;
  showQr?: boolean;
  qrValue?: string;
  compact?: boolean;
  style?: React.CSSProperties;
};

const WIDE_LAYOUTS = ["PHOTO_LEFT", "PHOTO_RIGHT", "SIDE_NOTES"];

const ROMAN_UNITS = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
const ROMAN_TENS = ["", "X", "XX", "XXX"];

function romanNumeral(value: number) {
  return ROMAN_TENS[Math.floor(value / 10)] + ROMAN_UNITS[value % 10];
}

function ratioOf(orientation: string, layout: string) {
  if (WIDE_LAYOUTS.includes(layout) && orientation === "PORTRAIT") return "1 / 1";
  if (layout === "TWO_MONTH" && orientation === "PORTRAIT") return "1 / 1";
  return ORIENTATIONS.find((item) => item.value === orientation)?.ratio ?? "2 / 3";
}

function readableOn(hex: string) {
  const value = hex.replace("#", "");
  if (value.length !== 6) return "#ffffff";
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? "#111827" : "#ffffff";
}

export function CalendarCard({
  month,
  year,
  imageUrl,
  secondImageUrl,
  thirdImageUrl,
  fourthImageUrl,
  caption,
  accentColor = "#C0402B",
  paperColor = "#FFFFFF",
  templateName,
  highlightDays = [],
  layout = "PHOTO_TOP",
  orientation = "PORTRAIT",
  showLunar = true,
  fontFamily = "SANS",
  numeralStyle = "ARABIC",
  accentColor2 = null,
  className,
  showQr = false,
  qrValue,
  compact = false,
  style,
}: CalendarCardProps) {
  const events = monthEvents(year, month);
  const midLunar = solarToLunar(15, month, year);
  const onAccent = readableOn(accentColor);
  const fontStack = FONT_FAMILIES.find((item) => item.value === fontFamily)?.stack ?? FONT_FAMILIES[0].stack;
  const ombre = accentColor2 && accentColor2 !== accentColor ? accentColor2 : null;
  const accentGradient = ombre ? "linear-gradient(135deg, " + accentColor + ", " + ombre + ")" : null;
  const accentTextStyle: React.CSSProperties = accentGradient
    ? { backgroundImage: accentGradient, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }
    : { color: accentColor };
  const numeralStyleOf = (color: string): React.CSSProperties =>
    numeralStyle === "OUTLINE"
      ? { color: "transparent", WebkitTextStroke: "0.4px " + color, textShadow: "none" }
      : { color };
  const dayNumeral = (value: number) => (numeralStyle === "ROMAN" ? romanNumeral(value) : String(value));

  const dayText = compact ? "text-[6.5px]" : "text-[10px]";
  const lunarText = compact ? "text-[4.5px]" : "text-[7px]";
  const weekdayText = compact ? "text-[5.5px]" : "text-[8px]";

  function renderGrid(targetMonth: number, variant: "light" | "dark", dense = false) {
    const cells = buildMonthDays(year, targetMonth);
    const scale = dense ? (compact ? "text-[5px]" : "text-[8px]") : dayText;
    const lunarScale = dense ? (compact ? "text-[3.5px]" : "text-[6px]") : lunarText;

    return (
      <div className="grid grid-cols-7 gap-x-[1px] gap-y-[2px] text-center">
        {WEEKDAY_LABELS.map((label, index) => (
          <span
            key={label}
            className={cx(
              "font-semibold uppercase",
              dense ? (compact ? "text-[4.5px]" : "text-[7px]") : weekdayText,
              index === 6 ? "" : variant === "dark" ? "text-white/55" : "text-black/45",
            )}
            style={index === 6 ? { color: accentColor } : undefined}
          >
            {label}
          </span>
        ))}

        {cells.map((cell, index) => {
          if (!cell) return <span key={index} />;
          const marked = targetMonth === month && highlightDays.includes(cell.day);
          const red = cell.isSunday || cell.isPublicHoliday;

          return (
            <span key={index} className="flex flex-col items-center leading-none">
              <span
                className={cx(
                  "tabular-nums",
                  scale,
                  marked ? "font-bold" : red ? "font-semibold" : "font-medium",
                  !red && !marked && (variant === "dark" ? "text-white/85" : "text-black/80"),
                )}
                style={
                  marked
                    ? {
                        backgroundImage: accentGradient ?? undefined,
                        backgroundColor: accentGradient ? undefined : accentColor,
                        color: onAccent,
                        borderRadius: "999px",
                        width: "1.6em",
                        lineHeight: "1.6em",
                      }
                    : red
                      ? numeralStyleOf(accentColor)
                      : numeralStyle === "OUTLINE"
                        ? numeralStyleOf(variant === "dark" ? "#ffffff" : "#111827")
                        : undefined
                }
              >
                {dayNumeral(cell.day)}
              </span>
              {showLunar && (
                <span
                  className={cx(lunarScale, "tabular-nums", variant === "dark" ? "text-white/40" : "text-black/35")}
                  style={cell.lunar.day === 1 ? { color: accentColor } : undefined}
                >
                  {cell.lunarLabel}
                </span>
              )}
            </span>
          );
        })}
      </div>
    );
  }

  function renderHeader(variant: "light" | "dark", targetMonth = month, small = false) {
    return (
      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p
            className={cx(
              "font-bold leading-none",
              small ? (compact ? "text-[9px]" : "text-[14px]") : compact ? "text-[13px]" : "text-[20px]",
            )}
            style={accentTextStyle}
          >
            {MONTH_LABELS[targetMonth - 1]}
          </p>
          {showLunar && !small && (
            <p
              className={cx(
                "mt-0.5 truncate",
                compact ? "text-[6px]" : "text-[9px]",
                variant === "dark" ? "text-white/55" : "text-black/50",
              )}
            >
              Âm lịch tháng {midLunar.month} · năm {yearCanChi(midLunar.year)}
            </p>
          )}
        </div>
        {!small && (
          <p
            className={cx(
              "shrink-0 font-bold tabular-nums leading-none",
              compact ? "text-[11px]" : "text-[16px]",
              variant === "dark" ? "text-white/70" : "text-black/45",
            )}
          >
            {year}
          </p>
        )}
      </div>
    );
  }

  function renderEvents(variant: "light" | "dark") {
    if (events.length === 0) return null;
    return (
      <p
        className={cx(
          "mt-2 truncate px-1.5 pb-2",
          compact ? "text-[5.5px]" : "text-[8px]",
          variant === "dark" ? "text-white/45" : "text-black/45",
        )}
      >
        {events
          .slice(0, 3)
          .map((event) => event.day + "/" + month + " " + event.name)
          .join(" · ")}
      </p>
    );
  }

  function renderQr(variant: "light" | "dark") {
    if (!showQr) return null;
    return (
      <div
        className={cx(
          "mt-2 flex items-center gap-2 border-t pt-1.5",
          variant === "dark" ? "border-white/15" : "border-black/10",
        )}
      >
        <QrGlyph color={accentColor} size={compact ? 12 : 18} />
        <p
          className={cx(
            "leading-tight",
            compact ? "text-[5px]" : "text-[7.5px]",
            variant === "dark" ? "text-white/50" : "text-black/50",
          )}
        >
          Quét thẻ này bằng camera điện thoại để xem video và lời chúc
        </p>
      </div>
    );
  }

  function renderCaption(variant: "light" | "dark") {
    if (!caption) return null;
    return (
      <p
        className={cx(
          "mt-1 truncate italic",
          compact ? "text-[5.5px]" : "text-[8px]",
          variant === "dark" ? "text-white/60" : "text-black/50",
        )}
      >
        {caption}
      </p>
    );
  }

  const sizedSrc = (src: string) => {
    if (!src.includes("images.unsplash.com")) return src;
    const targetWidth = compact ? 360 : 640;
    const targetHeight = Math.round(targetWidth * 1.33);
    return src
      .replace(/([?&])w=\d+/, "$1w=" + targetWidth)
      .replace(/([?&])h=\d+/, "$1h=" + targetHeight)
      .replace(/([?&])q=\d+/, "$1q=60")
      .concat(src.includes("auto=") ? "" : "&auto=format");
  };

  const photo = (src: string | null | undefined, altText: string, extra?: string) =>
    src ? (
      <img
        src={sizedSrc(src)}
        alt={altText}
        loading="lazy"
        decoding="async"
        className={cx("h-full w-full object-cover", extra)}
      />
    ) : (
      <div className={cx("grid h-full w-full place-items-center bg-black/5", extra)}>
        <span className={cx("text-black/35", compact ? "text-[6px]" : "text-[10px]")}>Chưa có ảnh</span>
      </div>
    );

  const brandTag =
    templateName && layout !== "BLOC_DAY" ? (
      <span
        className={cx(
          "absolute left-0 top-0 z-10 px-2 py-1 font-semibold uppercase tracking-wide",
          compact ? "text-[5.5px]" : "text-[8px]",
        )}
        style={{ backgroundColor: accentColor, color: onAccent }}
      >
        {templateName}
      </span>
    ) : null;

  const cornerQr = qrValue ? (
    <span
      className={cx(
        "absolute right-1.5 top-1.5 z-20 rounded-md border border-black/10 bg-white/95 p-0.5 shadow-sm backdrop-blur-sm",
        compact ? "w-[14%]" : "w-[15%]",
      )}
      title="Quét mã này để mở trang xem video và lời chúc"
    >
      <img
        src={"https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=0&data=" + encodeURIComponent(qrValue)}
        alt="Mã QR xem nội dung AR"
        loading="lazy"
        decoding="async"
        className="block h-auto w-full"
      />
    </span>
  ) : null;

  const shell = (children: React.ReactNode) => (
    <div
      className={cx("relative overflow-hidden rounded-[12px] border border-black/10", className)}
      style={{ backgroundColor: paperColor, aspectRatio: ratioOf(orientation, layout), fontFamily: fontStack, ...style }}
    >
      {brandTag}
      {children}
      {cornerQr}
    </div>
  );

  const calendarBlock = (variant: "light" | "dark" = "light", dense = false) => (
    <>
      {renderHeader(variant)}
      {renderCaption(variant)}
      <div className={dense ? "mt-1.5" : "mt-2"}>{renderGrid(month, variant, dense)}</div>
      {renderEvents(variant)}
    </>
  );

  if (layout === "BLOC_DAY") {
    const cells = buildMonthDays(year, month);
    const today = Math.min(new Date().getDate(), new Date(year, month, 0).getDate());
    const focus = cells.find((cell) => cell && cell.day === today) ?? cells.find((cell) => cell !== null);
    if (!focus) return shell(null);
    const weekdayName = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"][focus.weekday];

    return shell(
      <div className="flex h-full flex-col">
        <div
          className="flex items-center justify-between px-3 py-1.5"
          style={{ backgroundColor: accentColor, color: onAccent }}
        >
          <span className={cx("font-semibold", compact ? "text-[6px]" : "text-[9px]")}>
            {MONTH_LABELS[month - 1]} · {year}
          </span>
          <span className={cx("font-semibold", compact ? "text-[6px]" : "text-[9px]")}>{weekdayName}</span>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center px-3">
          <p
            className={cx("font-bold leading-none tabular-nums", compact ? "text-[62px]" : "text-[104px]")}
            style={numeralStyleOf(focus.isSunday || focus.isPublicHoliday ? accentColor : "#111827")}
          >
            {dayNumeral(focus.day)}
          </p>
          <p className={cx("mt-1 text-black/55", compact ? "text-[6px]" : "text-[10px]")}>
            Âm lịch {focus.lunar.day}/{focus.lunar.month} · {dayCanChi(focus.day, month, year)}
          </p>
          {focus.eventName && (
            <p
              className={cx("mt-1 font-semibold", compact ? "text-[6px]" : "text-[10px]")}
              style={{ color: accentColor }}
            >
              {focus.eventName}
            </p>
          )}
        </div>

        <div className="border-t border-black/10 px-3 py-2">
          {renderCaption("light")}
          {renderQr("light")}
        </div>
      </div>,
    );
  }

  if (layout === "PHOTO_FULL") {
    return shell(
      <div className="relative h-full w-full">
        <div className="absolute inset-0">{photo(imageUrl, caption || MONTH_LABELS[month - 1])}</div>
        <div className="absolute inset-x-0 bottom-0 bg-black/62 px-3 pb-2.5 pt-2">
          {calendarBlock("dark")}
          {renderQr("dark")}
        </div>
      </div>,
    );
  }

  if (layout === "PHOTO_LEFT" || layout === "PHOTO_RIGHT") {
    return shell(
      <div className={cx("flex h-full", layout === "PHOTO_RIGHT" && "flex-row-reverse")}>
        <div className="h-full w-[44%] shrink-0">{photo(imageUrl, caption || MONTH_LABELS[month - 1])}</div>
        <div className="flex min-w-0 flex-1 flex-col px-2.5 py-2">
          {calendarBlock("light", true)}
          <div className="mt-auto">{renderQr("light")}</div>
        </div>
      </div>,
    );
  }

  if (layout === "SIDE_NOTES") {
    return shell(
      <div className="flex h-full">
        <div className="flex min-w-0 flex-1 flex-col px-3 py-2.5">
          <div className="h-[38%] overflow-hidden rounded-[2px]">
            {photo(imageUrl, caption || MONTH_LABELS[month - 1])}
          </div>
          <div className="mt-2">{renderHeader("light")}</div>
          <div className="mt-1.5">{renderGrid(month, "light", true)}</div>
        </div>
        <div className="flex w-[34%] shrink-0 flex-col border-l border-black/10 px-2.5 py-2.5">
          <p
            className={cx("font-semibold uppercase tracking-wide", compact ? "text-[5px]" : "text-[7.5px]")}
            style={{ color: accentColor }}
          >
            Ghi chú trong tháng
          </p>
          <div className="mt-2 flex-1 space-y-[6px]">
            {Array.from({ length: compact ? 7 : 10 }, (_, index) => (
              <span key={index} className="block border-b border-black/12" />
            ))}
          </div>
          {renderQr("light")}
        </div>
      </div>,
    );
  }

  if (layout === "PHOTO_SPLIT") {
    return shell(
      <div className="flex h-full flex-col">
        <div className="flex h-[46%] gap-[2px]">
          <div className="h-full flex-1">{photo(imageUrl, caption || MONTH_LABELS[month - 1])}</div>
          <div className="h-full flex-1">{photo(secondImageUrl ?? imageUrl, MONTH_LABELS[month - 1])}</div>
        </div>
        <div className="flex flex-1 flex-col px-3 py-2.5">
          {calendarBlock("light")}
          <div className="mt-auto">{renderQr("light")}</div>
        </div>
      </div>,
    );
  }

  if (layout === "GRID_QUARTER") {
    return shell(
      <div className="flex h-full flex-col">
        <div className="grid h-[48%] grid-cols-2 grid-rows-2 gap-[2px]">
          {[imageUrl, secondImageUrl ?? imageUrl, thirdImageUrl ?? imageUrl, fourthImageUrl ?? secondImageUrl ?? imageUrl].map((src, index) => (
            <div key={index} className="h-full w-full overflow-hidden">
              {photo(src, MONTH_LABELS[month - 1] + " ảnh " + (index + 1))}
            </div>
          ))}
        </div>
        <div className="flex flex-1 flex-col px-3 py-2.5">
          {calendarBlock("light")}
          <div className="mt-auto">{renderQr("light")}</div>
        </div>
      </div>,
    );
  }

  if (layout === "POLAROID") {
    return shell(
      <div className="flex h-full flex-col items-center px-3 pb-2.5 pt-6">
        <div className="w-[82%] bg-white p-[6%] pb-[14%] shadow-none ring-1 ring-black/10">
          <div className="aspect-square w-full overflow-hidden">
            {photo(imageUrl, caption || MONTH_LABELS[month - 1])}
          </div>
        </div>
        <div className="mt-2 w-full flex-1">
          {renderHeader("light")}
          {renderCaption("light")}
          <div className="mt-1.5">{renderGrid(month, "light", true)}</div>
        </div>
        {renderQr("light")}
      </div>,
    );
  }

  if (layout === "STRIP_FILM") {
    return shell(
      <div className="flex h-full flex-col">
        <div className="bg-[#141414] px-1 pb-1 pt-[3px]">
          <div className="mb-[3px] flex justify-between px-[2px]">
            {Array.from({ length: 12 }, (_, index) => (
              <span key={index} className="h-[3px] w-[4px] rounded-[1px] bg-white/70" />
            ))}
          </div>
          <div className="flex h-[34%] gap-[2px]" style={{ height: compact ? "62px" : "108px" }}>
            {[imageUrl, secondImageUrl ?? imageUrl, thirdImageUrl ?? imageUrl].map((src, index) => (
              <div key={index} className="h-full flex-1 overflow-hidden">
                {photo(src, MONTH_LABELS[month - 1] + " khung " + (index + 1))}
              </div>
            ))}
          </div>
          <div className="mt-[3px] flex justify-between px-[2px]">
            {Array.from({ length: 12 }, (_, index) => (
              <span key={index} className="h-[3px] w-[4px] rounded-[1px] bg-white/70" />
            ))}
          </div>
        </div>
        <div className="flex flex-1 flex-col px-3 py-2.5">
          {calendarBlock("light")}
          <div className="mt-auto">{renderQr("light")}</div>
        </div>
      </div>,
    );
  }

  if (layout === "CIRCLE_PHOTO") {
    return shell(
      <div className="flex h-full flex-col items-center px-3 pb-2.5 pt-5">
        <div
          className="aspect-square w-[70%] overflow-hidden rounded-full"
          style={{ border: "3px solid " + accentColor }}
        >
          {photo(imageUrl, caption || MONTH_LABELS[month - 1])}
        </div>
        <div className="mt-2.5 w-full flex-1">
          {renderHeader("light")}
          {renderCaption("light")}
          <div className="mt-1.5">{renderGrid(month, "light", true)}</div>
        </div>
        {renderQr("light")}
      </div>,
    );
  }

  if (layout === "TWO_MONTH") {
    const nextMonth = month === 12 ? 1 : month + 1;
    return shell(
      <div className="flex h-full flex-col">
        <div className="h-[40%]">{photo(imageUrl, caption || MONTH_LABELS[month - 1])}</div>
        <div className="flex flex-1 flex-col px-2.5 py-2">
          {renderCaption("light")}
          <div className="mt-1 grid flex-1 grid-cols-2 gap-2.5">
            <div>
              {renderHeader("light", month, true)}
              <div className="mt-1">{renderGrid(month, "light", true)}</div>
            </div>
            <div className="border-l border-black/10 pl-2.5">
              {renderHeader("light", nextMonth, true)}
              <div className="mt-1">{renderGrid(nextMonth, "light", true)}</div>
            </div>
          </div>
          {renderQr("light")}
        </div>
      </div>,
    );
  }

  if (layout === "CALENDAR_TOP") {
    return shell(
      <div className="flex h-full flex-col">
        <div className="px-3 pb-2 pt-7">
          {calendarBlock("light")}
          {renderQr("light")}
        </div>
        <div className="flex-1">{photo(imageUrl, caption || MONTH_LABELS[month - 1])}</div>
      </div>,
    );
  }

  return shell(
    <div className="flex h-full flex-col">
      <div className={orientation === "LANDSCAPE" ? "h-[52%]" : "h-[56%]"}>
        {photo(imageUrl, caption || MONTH_LABELS[month - 1])}
      </div>
      <div className="flex flex-1 flex-col px-3 py-2.5">
        {calendarBlock("light")}
        <div className="mt-auto">{renderQr("light")}</div>
      </div>
    </div>,
  );
}

function QrGlyph({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0">
      <rect x="1" y="1" width="8" height="8" stroke={color} strokeWidth="2" />
      <rect x="15" y="1" width="8" height="8" stroke={color} strokeWidth="2" />
      <rect x="1" y="15" width="8" height="8" stroke={color} strokeWidth="2" />
      <rect x="4" y="4" width="2" height="2" fill={color} />
      <rect x="18" y="4" width="2" height="2" fill={color} />
      <rect x="4" y="18" width="2" height="2" fill={color} />
      <rect x="15" y="15" width="3" height="3" fill={color} />
      <rect x="20" y="15" width="3" height="3" fill={color} />
      <rect x="15" y="20" width="3" height="3" fill={color} />
      <rect x="20" y="20" width="3" height="3" fill={color} />
    </svg>
  );
}
