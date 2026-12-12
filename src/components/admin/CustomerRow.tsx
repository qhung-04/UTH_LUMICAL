"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock, Unlock } from "lucide-react";
import { cx } from "@/lib/utils";

export function CustomerRow({ id, isBlocked }: { id: string; isBlocked: boolean }) {
  const router = useRouter();
  const [blocked, setBlocked] = useState(isBlocked);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    const next = !blocked;
    await fetch("/api/admin/customers/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isBlocked: next }),
    });
    setBlocked(next);
    setLoading(false);
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      className={cx("chip", blocked ? "border-brand text-brand" : "border-success text-success")}
    >
      {loading ? <Loader2 size={11} className="animate-spin" /> : blocked ? <Lock size={11} /> : <Unlock size={11} />}
      {blocked ? "Đã khóa" : "Hoạt động"}
    </button>
  );
}
