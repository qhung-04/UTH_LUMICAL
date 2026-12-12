"use client";

import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { countdownParts } from "@/lib/utils";

export function CountdownLock({ unlockAt, monthName }: { unlockAt: string; monthName: string }) {
  const [parts, setParts] = useState(() => countdownParts(unlockAt));

  useEffect(() => {
    const timer = setInterval(() => setParts(countdownParts(unlockAt)), 1000);
    return () => clearInterval(timer);
  }, [unlockAt]);

  const blocks = [
    { value: parts.days, label: "ngày" },
    { value: parts.hours, label: "giờ" },
    { value: parts.minutes, label: "phút" },
    { value: parts.seconds, label: "giây" },
  ];

  return (
    <div className="border border-white/12 bg-black/45 p-7 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-star/50 text-star">
        <Lock size={22} />
      </span>
      <p className="mt-5 font-bold text-2xl text-white">{monthName} vẫn còn khóa</p>
      <p className="mt-2 text-sm text-white/50">Người tặng hẹn mở nội dung này vào đúng ngày kỷ niệm.</p>

      <div className="mt-7 grid grid-cols-4 gap-2">
        {blocks.map((block) => (
          <div key={block.label} className="border border-white/12 py-3">
            <p className="font-mono text-2xl tabular-nums text-star">{String(block.value).padStart(2, "0")}</p>
            <p className="mt-1 spec text-white/40">{block.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
