"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { LINE_PRICES, PRODUCT_LINES } from "@/lib/constants";
import { cx, formatPrice } from "@/lib/utils";

export function TemplateFilters({ total }: { total: number }) {
  const router = useRouter();
  const params = useSearchParams();
  const [openMobile, setOpenMobile] = useState(false);
  const current = params.get("line") ?? "";

  function pick(value: string) {
    const next = new URLSearchParams(params.toString());
    next.delete("page");
    if (!value || next.get("line") === value) next.delete("line");
    else next.set("line", value);
    const query = next.toString();
    router.push(query ? "/tuy-chinh?" + query : "/tuy-chinh", { scroll: false });
  }

  const panel = (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <p className="flex items-center gap-2 text-[14px] font-semibold text-ink">
          <SlidersHorizontal size={15} />
          Dòng sản phẩm
        </p>
        {current && (
          <button type="button" onClick={() => pick("")} className="link-brand text-[13px]">
            Xóa lọc
          </button>
        )}
      </div>

      <ul className="px-4 py-3">
        <li>
          <label className="flex cursor-pointer items-center gap-2.5 py-1.5 text-[13.5px] text-body hover:text-ink">
            <input
              type="checkbox"
              checked={current === ""}
              onChange={() => pick("")}
              className="h-4 w-4 rounded border-line-strong accent-[#d6342a]"
            />
            Tất cả dòng lịch
          </label>
        </li>
        {PRODUCT_LINES.map((option) => (
          <li key={option.value}>
            <label className="flex cursor-pointer items-center justify-between gap-2.5 py-1.5 text-[13.5px] text-body hover:text-ink">
              <span className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={current === option.value}
                  onChange={() => pick(option.value)}
                  className="h-4 w-4 rounded border-line-strong accent-[#d6342a]"
                />
                {option.label}
              </span>
              <span className="text-[12.5px] font-medium text-brand">{formatPrice(LINE_PRICES[option.value])}</span>
            </label>
          </li>
        ))}
      </ul>

      <div className="border-t border-line px-4 py-3">
        <p className="text-[13px] text-muted">{total} mẫu phù hợp · bạn tự thay ảnh của mình ở bước Studio</p>
      </div>
    </div>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpenMobile((value) => !value)}
        className="btn btn-outline btn-block mb-3 lg:hidden"
      >
        {openMobile ? <X size={15} /> : <SlidersHorizontal size={15} />}
        {openMobile ? "Đóng bộ lọc" : "Lọc theo dòng sản phẩm"}
        <span className="text-muted">({total})</span>
      </button>

      <div className={cx("lg:block", openMobile ? "block" : "hidden")}>{panel}</div>
    </>
  );
}
