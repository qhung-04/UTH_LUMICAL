import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { FONT_FAMILIES, PRINT_SPEC, WEEKDAY_LABELS } from "@/lib/constants";
import { PrintButton } from "@/components/admin/PrintButton";
import { LogoMark } from "@/components/Logo";
import { monthLabel } from "@/lib/utils";
import { buildMonthDays, monthEvents, solarToLunar, yearCanChi } from "@/lib/lunar";

function qrUrl(value: string) {
  return "https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=0&data=" + encodeURIComponent(value);
}

export default async function PrintSheetPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      template: true,
      project: { include: { months: { orderBy: { month: "asc" } }, specialDates: true } },
    },
  });

  if (!order) notFound();

  const project = order.project;
  const scanBase = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3200";
  const scanLink = scanBase + "/scan/" + project.shareToken;

  const highlightMap: Record<number, number[]> = {};
  project.specialDates.forEach((date) => {
    highlightMap[date.month] = [...(highlightMap[date.month] ?? []), date.day];
  });

  const accent = project.accentColor ?? order.template.accentColor;
  const paper = project.paperColor ?? order.template.paperColor;
  const showLunar = project.showLunar;
  const accent2 = project.accentColor2 && project.accentColor2 !== accent ? project.accentColor2 : null;
  const accentPaint = accent2 ? "linear-gradient(135deg, " + accent + ", " + accent2 + ")" : null;
  const fontStack = FONT_FAMILIES.find((item) => item.value === project.fontFamily)?.stack ?? FONT_FAMILIES[0].stack;
  const romanUnits = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
  const romanTens = ["", "X", "XX", "XXX"];
  const dayText = (value: number) =>
    project.numeralStyle === "ROMAN" ? romanTens[Math.floor(value / 10)] + romanUnits[value % 10] : String(value);
  const numeralPaint = (color: string) =>
    project.numeralStyle === "OUTLINE"
      ? { color: "transparent", WebkitTextStroke: "0.12mm " + color }
      : { color };

  const monthMap = new Map(project.months.map((month) => [month.month, month]));
  const bleed = PRINT_SPEC.bleedMm;
  const cardWidth = PRINT_SPEC.widthMm + bleed * 2;
  const cardHeight = PRINT_SPEC.heightMm + bleed * 2;

  return (
    <div className="bg-white">
      <div className="no-print border-b border-line bg-white p-6 md:p-10">
        <Link
          href={ "/admin/orders/" + order.id}
          className="inline-flex items-center gap-2 spec text-[10px] text-muted hover:text-ink"
        >
          <ArrowLeft size={13} />
          Về đơn hàng {order.code}
        </Link>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">Xưởng in</p>
            <h1 className="mt-3 text-3xl md:text-4xl">Bản in 12 thẻ · {project.title}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
              Khổ thành phẩm {PRINT_SPEC.widthMm} × {PRINT_SPEC.heightMm} mm, đã cộng bleed {bleed} mm mỗi cạnh thành{ ""}
              {cardWidth} × {cardHeight} mm. Vạch căn xén nằm ngoài vùng bleed. Xuất ở {PRINT_SPEC.dpi} DPI, chuyển hệ
              màu CMYK trước khi lên máy.
            </p>
          </div>
          <PrintButton />
        </div>

        <dl className="mt-8 grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Đơn hàng", order.code],
            ["Số lượng in", order.quantity + " bộ"],
            ["Giấy", "Bìa C300 cán màng mờ 2 mặt"],
            ["Mã quét", project.shareToken],
            ["Bố cục", project.layout ?? order.template.layout],
            ["Âm lịch", showLunar ? "Có in âm lịch và ngày lễ" : "Chỉ dương lịch"],
            ["Năm can chi", yearCanChi(solarToLunar(15, 6, project.year).year)],
          ].map(([label, value]) => (
            <div key={label} className="bg-white p-4">
              <dt className="spec text-[9px] text-muted">{label}</dt>
              <dd className="mt-1.5 font-mono text-sm">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="p-6 md:p-10">
        <div className="flex flex-wrap gap-6">
          {Array.from({ length: 12 }, (_, index) => index + 1).map((monthNumber) => {
            const month = monthMap.get(monthNumber);
            const cells = buildMonthDays(project.year, monthNumber);
            const events = monthEvents(project.year, monthNumber).slice(0, 3);
            const highlights = highlightMap[monthNumber] ?? [];

            return (
              <div key={monthNumber} className="relative" style={{ padding: "6mm" }}>
                <CropMarks bleed={bleed} width={cardWidth} height={cardHeight} />

                <div
                  className="relative overflow-hidden"
                  style={{
                    width: cardWidth + "mm",
                    height: cardHeight + "mm",
                    backgroundColor: paper,
                    padding: bleed + "mm",
                    fontFamily: fontStack,
                  }}
                >
                  <div className="flex h-full flex-col">
                    <div className="relative" style={{ height: "62%", backgroundColor: "#ded7c8" }}>
                      {month?.imageUrl ? (
                        <img src={month.imageUrl} alt={monthLabel(monthNumber)} className="h-full w-full object-cover" />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-[3mm] text-muted">Chưa có ảnh</div>
                      )}
                      <span
                        className="absolute left-0 top-0 px-[2mm] py-[1mm] text-[2.2mm] font-semibold uppercase tracking-wider text-white"
                        style={accentPaint ? { backgroundImage: accentPaint } : { backgroundColor: accent }}
                      >
                        {order.template.name}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col pt-[2mm]">
                      <div className="flex items-baseline justify-between">
                        <span
                          className="font-bold text-[5mm] leading-none"
                          style={
                            accentPaint
                              ? {
                                  backgroundImage: accentPaint,
                                  WebkitBackgroundClip: "text",
                                  backgroundClip: "text",
                                  color: "transparent",
                                }
                              : { color: accent }
                          }
                        >
                          {monthLabel(monthNumber)}
                        </span>
                        <span className="font-mono text-[3mm] text-muted">{project.year}</span>
                      </div>

                      {month?.caption && (
                        <p className="mt-[1mm] truncate font-bold text-[2.6mm] italic text-muted">{month.caption}</p>
                      )}

                      <div className="mt-[1.5mm] grid grid-cols-7 gap-y-[0.5mm] text-center">
                        {WEEKDAY_LABELS.map((label, index) => (
                          <span
                            key={label}
                            className="text-[1.8mm] font-semibold uppercase"
                            style={{ color: index === 6 ? accent : "#8b8b8b" }}
                          >
                            {label}
                          </span>
                        ))}
                        {cells.map((cell, index) => {
                          if (!cell) return <span key={index} />;
                          const marked = highlights.includes(cell.day);
                          const red = cell.isSunday || cell.isPublicHoliday;
                          return (
                            <span key={index} className="flex flex-col items-center leading-none">
                              <span
                                className="text-[2.2mm] leading-[1.4]"
                                style={
                                  marked
                                    ? {
                                        backgroundImage: accentPaint ?? undefined,
                                        backgroundColor: accentPaint ? undefined : accent,
                                        color: "#fff",
                                        fontWeight: 700,
                                        borderRadius: "999px",
                                        width: "3.2mm",
                                        lineHeight: "3.2mm",
                                      }
                                    : { ...numeralPaint(red ? accent : "#111111"), fontWeight: red ? 600 : 500 }
                                }
                              >
                                {dayText(cell.day)}
                              </span>
                              {showLunar && (
                                <span
                                  className="text-[1.4mm] leading-[1.3]"
                                  style={{ color: cell.lunar.day === 1 ? accent : "#9a9a9a" }}
                                >
                                  {cell.lunarLabel}
                                </span>
                              )}
                            </span>
                          );
                        })}
                      </div>

                      {events.length > 0 && (
                        <p className="mt-[1mm] truncate text-[1.5mm] text-black/50">
                          {events.map((event) => event.day + "/" + monthNumber + " " + event.name).join(" · ")}
                        </p>
                      )}

                      <div className="mt-auto flex items-end gap-[2mm] border-t border-black/12 pt-[1.5mm]">
                        <img src={qrUrl(scanLink + "?m=" + monthNumber)} alt={"Mã quét ngày kỷ niệm tháng " + monthNumber} style={{ width: "11mm", height: "11mm" }} />
                        <div className="min-w-0">
                          <span className="mb-[0.6mm] flex items-center gap-[1mm]">
                            <LogoMark size={9} brandColor={accent} />
                            <span className="text-[1.8mm] font-semibold text-ink">LumiCal</span>
                          </span>
                          <p className="text-[2mm] leading-tight text-ink">
                            Quét thẻ này bằng camera điện thoại để xem video và lời chúc.
                          </p>
                          <p className="mt-[0.8mm] font-mono text-[1.6mm] text-muted">
                            {project.shareToken} · {String(monthNumber).padStart(2, "0")}/{project.year}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CropMarks({ bleed, width, height }: { bleed: number; width: number; height: number }) {
  const corners = [
    { top: "6mm", left: "6mm", marks: [{ w: "4mm", h: "0.2mm", x: "-5mm", y: bleed + "mm" }, { w: "0.2mm", h: "4mm", x: bleed + "mm", y: "-5mm" }] },
    { top: "6mm", left: 6 + width + "mm", marks: [{ w: "4mm", h: "0.2mm", x: "1mm", y: bleed + "mm" }, { w: "0.2mm", h: "4mm", x: -bleed + "mm", y: "-5mm" }] },
    { top: 6 + height + "mm", left: "6mm", marks: [{ w: "4mm", h: "0.2mm", x: "-5mm", y: -bleed + "mm" }, { w: "0.2mm", h: "4mm", x: bleed + "mm", y: "1mm" }] },
    { top: 6 + height + "mm", left: 6 + width + "mm", marks: [{ w: "4mm", h: "0.2mm", x: "1mm", y: -bleed + "mm" }, { w: "0.2mm", h: "4mm", x: -bleed + "mm", y: "1mm" }] },
  ];

  return (
    <>
      {corners.map((corner, cornerIndex) =>
        corner.marks.map((mark, markIndex) => (
          <span
            key={cornerIndex + "-" + markIndex}
            className="absolute bg-ink"
            style={{
              top: "calc(" + corner.top + " + " + mark.y + ")",
              left: "calc(" + corner.left + " + " + mark.x + ")",
              width: mark.w,
              height: mark.h,
            }}
          />
        )),
      )}
    </>
  );
}
