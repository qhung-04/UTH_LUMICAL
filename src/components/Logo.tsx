import Link from "next/link";
import { cx } from "@/lib/utils";

export function LogoMark({
  size = 36,
  className,
}: {
  size?: number;
  className?: string;
  brandColor?: string;
}) {
  return (
    <img
      src="/logo-mark.png"
      alt="LumiCal"
      width={413}
      height={400}
      style={{ height: size, width: "auto" }}
      className={cx("shrink-0", className)}
    />
  );
}

export function Logo({
  href = "/",
  size = 36,
  tone = "light",
  subtitle = "Lịch tương tác AR",
  showSubtitle = true,
  className,
}: {
  href?: string | null;
  size?: number;
  tone?: "light" | "dark";
  subtitle?: string;
  showSubtitle?: boolean;
  className?: string;
}) {
  const content =
    tone === "dark" ? (
      <span className={cx("flex items-center gap-2.5 text-white", className)}>
        <img
          src="/logo-mark-light.png"
          alt="LumiCal"
          width={413}
          height={400}
          style={{ height: size, width: "auto" }}
          className="shrink-0"
        />
        <span className="leading-tight">
          <span className="block font-display text-[18px] font-bold tracking-[0.01em]">LumiCal</span>
          {showSubtitle && <span className="block text-[11px] text-white/60">{subtitle}</span>}
        </span>
      </span>
    ) : (
      <span className={cx("flex items-center", className)}>
        <img
          src="/logo-lumical.png"
          alt="LumiCal"
          width={667}
          height={600}
          style={{ height: size * 1.7, width: "auto" }}
          className="shrink-0"
        />
      </span>
    );

  if (!href) return content;
  return <Link href={href}>{content}</Link>;
}
