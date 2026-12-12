"use client";

import { useState } from "react";
import { Check, Mic, Trash2, Video, X } from "lucide-react";
import { cx, formatDate } from "@/lib/utils";
import { useConfirm } from "@/components/ConfirmDialog";

type AdminWish = {
  id: string;
  name: string;
  relation: string | null;
  avatarUrl: string;
  message: string;
  mediaType: string;
  mediaUrl: string | null;
  status: string;
  createdAt: string;
  projectTitle: string;
  ownerName: string;
};

const FILTERS = [
  ["ALL", "Tất cả"],
  ["PENDING", "Chờ hiển thị"],
  ["APPROVED", "Đang hiện"],
  ["REJECTED", "Đang ẩn"],
] as const;

export function WishModeration({ wishes: initial }: { wishes: AdminWish[] }) {
  const [wishes, setWishes] = useState(initial);
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>("PENDING");
  const { confirm: askConfirm, dialog: confirmDialog } = useConfirm();

  const shown = wishes.filter((wish) => (filter === "ALL" ? true : wish.status === filter));

  async function setStatus(id: string, status: string) {
    setWishes((prev) => prev.map((wish) => (wish.id === id ? { ...wish, status } : wish)));
    await fetch("/api/wishes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
  }

  async function remove(id: string) {
    const agreed = await askConfirm({
      title: "Xóa lời chúc này?",
      message: "Chủ bộ lịch sẽ nhận được thông báo về việc gỡ nội dung này. Thao tác không thể hoàn tác.",
    });
    if (!agreed) return;
    setWishes((prev) => prev.filter((wish) => wish.id !== id));
    await fetch("/api/wishes?id=" + id, { method: "DELETE" });
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map(([key, label]) => (
          <button key={key} type="button" onClick={() => setFilter(key)} className={cx("chip", filter === key && "chip-active")}>
            {label}
            <span className="ml-1 opacity-60">
              {key === "ALL" ? wishes.length : wishes.filter((wish) => wish.status === key).length}
            </span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="mt-8 border border-dashed border-line px-5 py-14 text-center text-sm text-muted rounded-md">
          Không có lời chúc nào trong mục này.
        </p>
      ) : (
        <div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((wish) => (
            <div key={wish.id} className="flex flex-col border border-line bg-white p-5 rounded-md">
              <div className="flex items-center gap-3">
                <img src={wish.avatarUrl} alt={wish.name} className="h-11 w-11 rounded-full border border-line bg-soft" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{wish.name}</p>
                  <p className="spec text-muted">{wish.relation || "Không ghi quan hệ"}</p>
                </div>
                {wish.mediaType === "AUDIO" && <Mic size={14} className="text-brand" />}
                {wish.mediaType === "VIDEO" && <Video size={14} className="text-success" />}
              </div>

              <p className="mt-4 flex-1 font-bold text-[15px] italic leading-relaxed text-ink/85">“{wish.message}”</p>

              {wish.mediaUrl && wish.mediaType === "AUDIO" && <audio src={wish.mediaUrl} controls className="mt-4 w-full" />}

              <p className="mt-4 spec text-muted">
                {wish.projectTitle} · của {wish.ownerName} · {formatDate(wish.createdAt)}
              </p>

              <div className="mt-4 flex items-center gap-2 border-t border-line pt-4">
                {wish.status !== "APPROVED" && (
                  <button type="button" onClick={() => setStatus(wish.id, "APPROVED")} className="btn btn-success btn-sm">
                    <Check size={13} />
                    Hiện
                  </button>
                )}
                {wish.status !== "REJECTED" && (
                  <button type="button" onClick={() => setStatus(wish.id, "REJECTED")} className="btn btn-ghost btn-sm">
                    <X size={13} />
                    Ẩn
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(wish.id)}
                  className="ml-auto text-muted transition-colors hover:text-brand"
                  aria-label={ "Xóa lời chúc của " + wish.name}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {confirmDialog}
    </div>
  );
}
