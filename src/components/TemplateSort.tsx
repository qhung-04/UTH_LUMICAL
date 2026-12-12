"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SORT_OPTIONS } from "@/lib/constants";

export function TemplateSort() {
  const router = useRouter();
  const params = useSearchParams();

  return (
    <label className="flex items-center gap-2 text-[13.5px] text-muted">
      Sắp xếp
      <select
        className="field h-9 w-auto py-0 text-[13.5px]"
        value={params.get("sort") ?? "popular"}
        onChange={(event) => {
          const next = new URLSearchParams(params.toString());
          if (event.target.value === "popular") next.delete("sort");
          else next.set("sort", event.target.value);
          const query = next.toString();
          router.push(query ? "/tuy-chinh?" + query : "/tuy-chinh", { scroll: false });
        }}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
