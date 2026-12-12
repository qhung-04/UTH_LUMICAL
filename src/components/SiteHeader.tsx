"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  Phone,
  ScanLine,
  ShieldCheck,
  Settings,
  Truck,
  User,
  X,
} from "lucide-react";
import { SITE } from "@/lib/constants";
import { cx } from "@/lib/utils";
import { Logo } from "@/components/Logo";
import { LanguageSwitch, useLanguage } from "@/components/LanguageProvider";
import { ThemeToggle } from "@/components/ThemeToggle";

type HeaderUser = { id: string; name: string; role: string } | null;

const CATEGORIES = [
  { href: "/", key: "home" },
  { href: "/gioi-thieu", key: "about" },
  { href: "/blog", key: "blog" },
  { href: "/tuy-chinh", key: "catalog" },
  { href: "/huong-dan", key: "guide" },
  { href: "/lien-he", key: "contact" },
  { href: "/chinh-sach", key: "policy" },
] as const;

export function SiteHeader({ user }: { user: HeaderUser }) {
  const { t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-50 bg-white">
      <div className="bg-dark text-white">
        <div className="container-x flex h-9 items-center justify-between gap-4 text-[12.5px]">
          <div className="flex items-center gap-5">
            <a href={"tel:" + SITE.hotline.replace(/\s/g, "")} className="flex items-center gap-1.5 hover:underline">
              <Phone size={13} />
              {t.hotline} {SITE.hotline}
            </a>
            <span className="hidden items-center gap-1.5 text-white/70 sm:flex">
              <Truck size={13} />
              {t.shipping}
            </span>
            <span className="hidden items-center gap-1.5 text-white/70 lg:flex">
              <ShieldCheck size={13} />
              {t.freeDesign}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/tai-khoan" className="hidden hover:underline sm:inline">
              {t.trackOrder}
            </Link>
            <Link href="/#cau-hoi" className="hover:underline">
              {t.support}
            </Link>
          </div>
        </div>
      </div>

      <div className="border-b border-line bg-white">
        <div className="container-x flex h-[68px] items-center gap-4">
          <Logo className="shrink-0" />

          <div className="ml-auto flex items-center gap-2">
            <div className="hidden items-center gap-2 md:flex">
              <LanguageSwitch />
              <ThemeToggle />
            </div>

            <Link href="/artivive" className="btn btn-glow btn-sm hidden md:inline-flex">
              <ScanLine size={15} />
              {t.scanDemo}
            </Link>

            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountOpen((value) => !value)}
                  className="btn btn-outline btn-sm"
                  aria-expanded={accountOpen}
                >
                  <User size={15} />
                  <span className="max-w-[90px] truncate">{user.name.split(" ").slice(-1)[0]}</span>
                  <ChevronDown size={14} />
                </button>

                <AnimatePresence>
                  {accountOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full z-50 mt-1.5 w-52 overflow-hidden rounded-md border border-line bg-white"
                    >
                      <Link href="/tai-khoan" className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-soft">
                        <User size={15} className="text-muted" />
                        {t.myAccount}
                      </Link>
                      <Link
                        href="/tai-khoan#bo-lich"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-soft"
                      >
                        <LayoutGrid size={15} className="text-muted" />
                        {t.myCalendars}
                      </Link>
                      <Link href="/tai-khoan" className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-soft">
                        <Package size={15} className="text-muted" />
                        {t.orders}
                      </Link>
                      <Link href="/tai-khoan/cai-dat" className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-soft">
                        <Settings size={15} className="text-muted" />
                        {t.settings}
                      </Link>
                      {user.role === "ADMIN" && (
                        <Link
                          href="/admin"
                          className="flex items-center gap-2 border-t border-line px-4 py-2.5 text-sm hover:bg-soft"
                        >
                          <ShieldCheck size={15} className="text-muted" />
                          {t.adminPanel}
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={logout}
                        className="flex w-full items-center gap-2 border-t border-line px-4 py-2.5 text-left text-sm text-brand hover:bg-soft"
                      >
                        <LogOut size={15} />
                        {t.signOut}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link href="/dang-nhap" className="btn btn-outline btn-sm">
                <User size={15} />
                <span className="hidden sm:inline">{t.signIn}</span>
              </Link>
            )}

            <Link href="/tuy-chinh" className="btn btn-brand btn-sm hidden sm:inline-flex">
              {t.designNow}
            </Link>

            <button
              className="grid h-9 w-9 place-items-center rounded-md border border-line-strong lg:hidden"
              onClick={() => setOpen((value) => !value)}
              aria-label={t.openMenu}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      <nav className="hidden border-b border-line bg-white lg:block">
        <div className="container-x flex h-11 items-center gap-1">
          {CATEGORIES.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cx(
                  "rounded-md px-3.5 py-2 text-[15px] font-semibold transition-colors hover:bg-soft hover:text-brand",
                  active ? "text-brand" : "text-ink",
                )}
              >
                {t.nav[item.key]}
              </Link>
            );
          })}

        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-b border-line bg-white lg:hidden"
          >
            <div className="container-x py-4">
              <div className="flex justify-end gap-2">
                <LanguageSwitch />
                <ThemeToggle />
              </div>

              <div className="divide-line mt-4 rounded-md border border-line">
                {CATEGORIES.map((item) => (
                  <Link key={item.href} href={item.href} className="block px-4 py-3 text-sm font-medium">
                    {t.nav[item.key]}
                  </Link>
                ))}
              </div>

              <div className="mt-3 flex gap-2">
                <Link href="/tuy-chinh" className="btn btn-brand btn-block">
                  {t.designNow}
                </Link>
                <Link href="/artivive" className="btn btn-outline btn-block">
                  <ScanLine size={15} />
                  {t.scanDemo}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
