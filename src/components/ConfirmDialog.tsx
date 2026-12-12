"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";

type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
};

type PendingConfirm = ConfirmOptions & { resolve: (value: boolean) => void };

export function useConfirm() {
  const [pending, setPending] = useState<PendingConfirm | null>(null);
  const pendingRef = useRef<PendingConfirm | null>(null);

  useEffect(() => {
    pendingRef.current = pending;
  }, [pending]);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setPending({ ...options, resolve });
    });
  }, []);

  const settle = useCallback((value: boolean) => {
    const current = pendingRef.current;
    setPending(null);
    current?.resolve(value);
  }, []);

  useEffect(() => {
    if (!pending) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") settle(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [pending, settle]);

  const dialog = (
    <AnimatePresence>
      {pending && (
        <motion.div
          className="fixed inset-0 z-[90] grid place-items-center bg-ink/45 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => settle(false)}
          role="presentation"
        >
          <motion.div
            onClick={(event) => event.stopPropagation()}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="w-full max-w-md rounded-md border border-line bg-white p-6"
            role="alertdialog"
            aria-modal="true"
            aria-label={pending.title}
          >
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
                <AlertTriangle size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-[18px] leading-snug">{pending.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-muted">{pending.message}</p>
              </div>
              <button
                type="button"
                onClick={() => settle(false)}
                className="shrink-0 text-muted transition-colors hover:text-ink"
                aria-label="Đóng"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button type="button" className="btn btn-outline" onClick={() => settle(false)}>
                {pending.cancelLabel ?? "Hủy"}
              </button>
              <button type="button" className="btn btn-brand" onClick={() => settle(true)}>
                {pending.confirmLabel ?? "Xóa"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return { confirm, dialog };
}
