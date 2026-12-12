"use client";

import { useState } from "react";
import { TemplateCover } from "@/components/TemplateCover";
import { cx, layoutLabel, orientationLabel } from "@/lib/utils";

const TABS = [
  { key: "months", label: "Bố cục 12 tháng" },
  { key: "spec", label: "Quy cách in ấn" },
  { key: "ar", label: "Nội dung AR" },
  { key: "ship", label: "Giao hàng và đổi trả" },
] as const;



const AR_ITEMS = [
  ["Thước phim kỷ niệm", "Mỗi tháng một video 15–60 giây, hiện ngay trên ảnh in khi quét bằng Artivive."],
  ["Âm thanh và giọng nói", "Gắn link Spotify hoặc ghi âm cá nhân cho từng tháng."],
  ["Ngày kỷ niệm", "Đánh dấu ngày, thêm ảnh, nhật ký và ghi âm 30 giây."],
  ["Khóa ngày xem", "Hẹn ngày mở khóa bí mật cho ngày đặc biệt."],
  ["QR Tarot bìa trước", "Quét bìa trước để rút một quẻ Tarot ngẫu nhiên mỗi ngày."],
  ["Video recap bìa sau", "Lưới 12 ảnh của năm, quét để xem slideshow tổng hợp."],
];

const SHIP_ITEMS = [
  ["Thời gian sản xuất", "3–4 ngày làm việc kể từ khi duyệt bản in."],
  ["Thời gian giao", "5–7 ngày cho đơn lẻ, 10–14 ngày cho đơn từ 20 bộ."],
  ["Phí vận chuyển", "30.000 ₫, miễn phí cho đơn từ 3 bộ."],
  ["Đổi trả", "In lại miễn phí nếu lỗi in ấn hoặc hư hỏng khi vận chuyển."],
  ["Sửa nội dung", "Đổi video, ghi âm và lời nhắn bất cứ lúc nào sau khi in."],
];

export function TemplateTabs({
  template,
  year,
}: {
  template: {
    name: string;
    slug: string;
    description: string;
    accentColor: string;
    paperColor: string;
    coverUrl: string;
    layout: string;
    orientation: string;
    showLunar: boolean;
    sizeLabel: string;
    paperLabel: string;
    sheetCount: number;
  };
  year: number;
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("months");

  const specs: Array<[string, string]> = [
    ["Khổ thành phẩm", template.sizeLabel],
    ["Số tờ mỗi bộ", template.sheetCount + " tờ"],
    ["Giấy in", template.paperLabel],
    ["Bố cục", layoutLabel(template.layout) + " · khổ " + orientationLabel(template.orientation).toLowerCase()],
    ["Âm lịch", template.showLunar ? "Có in âm lịch, can chi và ngày lễ" : "Chỉ in dương lịch"],
    ["Độ phân giải", "300 DPI, hệ màu CMYK"],
    ["Lề tràn", "Bleed 2 mm, có vạch căn xén"],
    ["Ảnh khách gửi", "Tối thiểu 1500 × 2000 px mỗi tháng"],
  ];

  return (
    <div>
      <div className="flex gap-1 overflow-x-auto no-scrollbar border-b border-line">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={cx(
              "shrink-0 border-b-2 px-4 py-2.5 text-[14px] font-medium transition-colors",
              tab === item.key ? "border-brand text-brand" : "border-transparent text-muted hover:text-ink",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="pt-6">
        {tab === "months" && (
          <div>
            <p className="max-w-2xl text-[14px] leading-relaxed text-muted">
              Bố cục {layoutLabel(template.layout).toLowerCase()}, in kèm âm lịch và ngày lễ Việt Nam. Đây là cách 12
              tờ trông ra sao khi bạn thả ảnh của mình vào.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
              {Array.from({ length: 12 }, (_, index) => index + 1).map((month) => (
                <TemplateCover
                  key={month}
                  template={{
                    name: template.name,
                    accentColor: template.accentColor,
                    paperColor: template.paperColor,
                    coverUrl: template.coverUrl,
                    layout: template.layout,
                    orientation: template.orientation,
                    showLunar: template.showLunar,
                  }}
                  month={month}
                  year={year}
                  compact
                />
              ))}
            </div>
          </div>
        )}

        {tab === "spec" && (
          <div className="card max-w-3xl overflow-hidden">
            <table className="w-full text-left text-[14px]">
              <tbody className="divide-line">
                {specs.map(([label, value]) => (
                  <tr key={label}>
                    <th scope="row" className="w-[35%] bg-soft px-4 py-3 font-medium text-ink">
                      {label}
                    </th>
                    <td className="px-4 py-3 text-body">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "ar" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {AR_ITEMS.map(([title, body]) => (
              <div key={title} className="card p-5">
                <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{body}</p>
              </div>
            ))}
          </div>
        )}

        {tab === "ship" && (
          <div className="card max-w-3xl overflow-hidden">
            <table className="w-full text-left text-[14px]">
              <tbody className="divide-line">
                {SHIP_ITEMS.map(([label, value]) => (
                  <tr key={label}>
                    <th scope="row" className="w-[35%] bg-soft px-4 py-3 font-medium text-ink">
                      {label}
                    </th>
                    <td className="px-4 py-3 text-body">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
