"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

export function OrderRow({ orderId, children }: { orderId: string; children: ReactNode }) {
  const router = useRouter();
  return (
    <tr
      onClick={() => router.push("/admin/orders/" + orderId)}
      onKeyDown={(event) => {
        if (event.key === "Enter") router.push("/admin/orders/" + orderId);
      }}
      tabIndex={0}
      role="link"
      className="cursor-pointer border-b border-line transition-colors last:border-b-0 hover:bg-soft focus:bg-soft focus:outline-none"
    >
      {children}
    </tr>
  );
}
