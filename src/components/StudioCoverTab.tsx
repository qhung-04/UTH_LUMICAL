"use client";

import { Film, QrCode, Sparkles } from "lucide-react";
import { MONTH_LABELS } from "@/lib/constants";
import { qrImageUrl } from "@/lib/utils";

export type CoverMonth = { month: number; imageUrl: string | null };

export function StudioCoverTab({
  title,
  year,
  templateName,
  accentColor,
  paperColor,
  months,
  scanUrl,
}: {
  title: string;
  year: number;
  templateName: string;
  accentColor: string;
  paperColor: string;
  months: CoverMonth[];
  scanUrl: string;
}) {
  const filled = months.filter((month) => month.imageUrl).length;
  const tarotUrl = scanUrl + "?view=tarot";
  const recapUrl = scanUrl + "?view=recap";

  return (
    <div>
      <div className="max-w-2xl">
        <h2 className="text-2xl">Trang bìa</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Bìa trước và bìa sau tự đồng bộ theo tên bộ lịch, năm và 12 ảnh tháng bạn đã tải. Không cần chỉnh tay,
          mọi thay đổi ở tab 12 tháng đều cập nhật lại ngay tại đây.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles size={15} className="text-brand" />
            <p className="text-[14px] font-semibold text-ink">Bìa trước · mã QR Tarot</p>
          </div>
          <div className="mt-3 rounded-md border border-line bg-soft p-5">
            <div
              className="relative mx-auto w-full max-w-[300px] overflow-hidden rounded-[6px] shadow-[var(--shadow-card)]"
              style={{ aspectRatio: "2 / 3", backgroundColor: paperColor }}
              data-testid="cover-front"
            >
              <div className="absolute inset-x-0 top-0 h-[8%]" style={{ backgroundColor: accentColor }} />
              <div className="absolute inset-x-0 top-[8%] flex h-[52%] flex-col items-center justify-center px-6 text-center">
                <p className="spec text-[9px]" style={{ color: accentColor }}>
                  {templateName}
                </p>
                <p className="mt-3 font-display text-[26px] font-bold leading-[1.15] text-ink">{title}</p>
                <p className="mt-2 font-script text-[22px]" style={{ color: accentColor }}>
                  {year}
                </p>
              </div>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-5 pb-5">
                <p className="max-w-[60%] text-[11px] font-semibold leading-snug text-ink">
                  Đón nhận tarot ngày hôm nay của bạn nào ❤️
                </p>
                <img
                  src={qrImageUrl(tarotUrl, 120)}
                  alt="Mã QR rút quẻ Tarot mỗi ngày"
                  className="h-16 w-16 rounded-[3px] border border-line bg-white p-1"
                />
              </div>
            </div>
          </div>
          <ul className="mt-3 space-y-1.5 text-[13px] text-muted">
            <li className="flex gap-2">
              <QrCode size={14} className="mt-0.5 shrink-0 text-brand" />
              Mã QR tĩnh in nhỏ ở góc bìa. Quét vào là rút một quẻ Tarot ngẫu nhiên, mỗi ngày một lá khác nhau.
            </li>
            <li className="flex gap-2">
              <Sparkles size={14} className="mt-0.5 shrink-0 text-brand" />
              Tên bộ lịch và năm lấy từ bước đặt tên, đổi ở tài khoản là bìa đổi theo.
            </li>
          </ul>
        </div>

        <div>
          <div className="flex items-center gap-2">
            <Film size={15} className="text-brand" />
            <p className="text-[14px] font-semibold text-ink">Bìa sau · video recap 12 tháng</p>
          </div>
          <div className="mt-3 rounded-md border border-line bg-soft p-5">
            <div
              className="relative mx-auto w-full max-w-[300px] overflow-hidden rounded-[6px] p-3 shadow-[var(--shadow-card)]"
              style={{ aspectRatio: "2 / 3", backgroundColor: paperColor }}
              data-testid="cover-back"
            >
              <div className="grid h-[78%] grid-cols-3 gap-1.5">
                {months.map((month) => (
                  <div
                    key={month.month}
                    className="relative overflow-hidden rounded-[3px] bg-line"
                    title={MONTH_LABELS[month.month - 1]}
                  >
                    {month.imageUrl ? (
                      <img src={month.imageUrl} alt={MONTH_LABELS[month.month - 1]} className="h-full w-full object-cover" />
                    ) : (
                      <span className="absolute inset-0 grid place-items-center text-[9px] font-semibold text-muted">
                        {month.month}
                      </span>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-2 flex h-[calc(22%-0.5rem)] items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-semibold text-ink">{title}</p>
                  <p className="text-[10px] text-muted">Quét để xem lại 12 tháng · {year}</p>
                </div>
                <img
                  src={qrImageUrl(recapUrl, 120)}
                  alt="Mã QR xem video recap"
                  className="h-14 w-14 shrink-0 rounded-[3px] border border-line bg-white p-1"
                />
              </div>
            </div>
          </div>
          <ul className="mt-3 space-y-1.5 text-[13px] text-muted">
            <li className="flex gap-2">
              <Film size={14} className="mt-0.5 shrink-0 text-brand" />
              Lưới 12 ô lấy đúng ảnh in của từng tháng. Hiện có {filled}/12 tháng có ảnh.
            </li>
            <li className="flex gap-2">
              <QrCode size={14} className="mt-0.5 shrink-0 text-brand" />
              Quét mã ở bìa sau sẽ mở video recap dạng slideshow tổng hợp 12 ảnh đó.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
