"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, ShieldCheck, UserCircle2 } from "lucide-react";

export function AdminAccountMenu({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div ref={boxRef} className="fixed right-5 top-5 z-50">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="Tài khoản quản trị"
        className="grid h-11 w-11 place-items-center rounded-full border border-line bg-white text-ink shadow-[var(--shadow-soft)] transition-colors hover:border-brand hover:text-brand"
      >
        <UserCircle2 size={20} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-md border border-line bg-white shadow-[var(--shadow-card)]"
          >
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
                <ShieldCheck size={17} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[14px] font-semibold text-ink">{name}</p>
                <p className="truncate text-[12.5px] text-muted">{email}</p>
              </div>
            </div>
            <p className="px-4 py-2.5 text-[12.5px] text-muted">Đang đăng nhập với quyền quản trị viên.</p>
            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center gap-2 border-t border-line px-4 py-3 text-left text-[14px] text-brand transition-colors hover:bg-soft"
            >
              <LogOut size={15} />
              Đăng xuất
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
