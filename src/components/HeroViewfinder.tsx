"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Heart, ScanLine, Volume2 } from "lucide-react";
import { WEEKDAY_LABELS } from "@/lib/constants";
import { buildMonthGrid } from "@/lib/utils";

const PRINT_PHOTO =
  "https://res.cloudinary.com/daytrfyrg/video/upload/so_3,c_fill,ar_3:4,w_720,g_auto,q_auto,f_jpg/postcraft/site/hero-family.jpg";
const AR_VIDEO =
  "https://res.cloudinary.com/daytrfyrg/video/upload/c_fill,ar_9:16,w_480,q_auto/postcraft/site/hero-family.mp4";

const HERO_YEAR = 2026;
const HERO_MONTH = 2;
const HERO_HIGHLIGHT = 14;

const QR_CELLS = [
  1, 1, 1, 0, 1,
  1, 0, 1, 1, 0,
  1, 1, 0, 1, 1,
  0, 1, 1, 0, 1,
  1, 0, 1, 1, 1,
];

export function HeroViewfinder() {
  const [scanning, setScanning] = useState(false);
  const [hovering, setHovering] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (hovering) {
      setScanning(true);
      return;
    }
    let alive = true;
    const cycle = () => {
      if (!alive) return;
      setScanning(true);
      window.setTimeout(() => alive && setScanning(false), 4200);
    };
    cycle();
    timerRef.current = setInterval(cycle, 8000);
    return () => {
      alive = false;
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [hovering]);

  const cells = buildMonthGrid(HERO_YEAR, HERO_MONTH);

  return (
    <div>
      <div
        onPointerEnter={() => setHovering(true)}
        onPointerLeave={() => setHovering(false)}
        className="relative select-none overflow-hidden rounded-[18px] border border-dark-line"
        style={{ aspectRatio: "1 / 1", background: "#0d0a07", perspective: "900px" }}
      >
        <span
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 52% 40% at 50% 44%, rgba(255,226,178,0.30) 0%, rgba(70,52,34,0.16) 42%, rgba(8,6,4,0.94) 78%)",
          }}
          aria-hidden
        />

        <span
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%]"
          style={{
            background: "linear-gradient(180deg, #3a2a1c 0%, #241a11 55%, #140e09 100%)",
            transform: "rotateX(62deg)",
            transformOrigin: "top center",
          }}
          aria-hidden
        />

        <div className="absolute inset-0 grid place-items-center p-8">
          <div className="relative w-full max-w-[210px]" style={{ transform: "translateX(-12%) translateY(-6%)" }}>
            <span
              className="absolute -bottom-6 left-1/2 h-7 w-[132%] -translate-x-1/2 rounded-[50%] blur-[10px]"
              style={{ background: "rgba(0,0,0,0.55)" }}
              aria-hidden
            />

            <span
              className="absolute -left-[11px] top-[5%] h-[96%] w-[9px] rounded-[3px]"
              style={{ background: "linear-gradient(180deg,#caa079,#8a6c4c)" }}
              aria-hidden
            />
            <span
              className="absolute -right-[11px] top-[5%] h-[96%] w-[9px] rounded-[3px]"
              style={{ background: "linear-gradient(180deg,#caa079,#8a6c4c)" }}
              aria-hidden
            />
            <span
              className="absolute -top-[7px] left-1/2 h-[7px] w-[122%] -translate-x-1/2 rounded-full"
              style={{ background: "linear-gradient(180deg,#ded7cd,#8f8880)" }}
              aria-hidden
            />

            <div
              className="relative overflow-hidden rounded-[6px] bg-white shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
              style={{ aspectRatio: "2 / 3" }}
            >
              <img
                src={PRINT_PHOTO}
                alt="Ảnh gia đình in trên tờ lịch tháng Hai"
                className="absolute inset-x-0 top-0 h-[64%] w-full object-cover"
                draggable={false}
              />

              <span
                className="absolute inset-x-0 top-0 h-[64%] transition-opacity duration-700"
                style={{
                  opacity: scanning ? 1 : 0,
                  boxShadow: "inset 0 0 0 2px rgba(240,90,78,0.85)",
                }}
                aria-hidden
              />

              <div className="absolute left-0 top-0 bg-brand px-2 py-1 spec text-[8px] text-white">Gia đình mình</div>

              <div className="absolute inset-x-0 bottom-0 h-[36%] px-3 pt-2">
                <div className="flex items-baseline justify-between">
                  <p className="font-bold text-[15px] leading-none text-brand">Tháng Hai</p>
                  <p className="spec text-[9px] text-muted">{HERO_YEAR}</p>
                </div>
                <div className="mt-2 grid grid-cols-7 gap-y-[1px] pr-7 text-center">
                  {WEEKDAY_LABELS.map((label) => (
                    <span key={label} className="spec text-[5px] text-muted">
                      {label}
                    </span>
                  ))}
                  {cells.map((day, index) => (
                    <span
                      key={index}
                      className={
                        "text-[7px] tabular-nums leading-[1.5] " +
                        (day === null ? "opacity-0 " : "") +
                        (day === HERO_HIGHLIGHT ? "font-bold text-white" : "text-ink/70")
                      }
                      style={
                        day === HERO_HIGHLIGHT
                          ? { background: "#D5372B", borderRadius: "999px", display: "inline-block", width: "1.6em" }
                          : undefined
                      }
                    >
                      {day ?? ""}
                    </span>
                  ))}
                </div>
              </div>

              <div className="absolute bottom-1.5 right-1.5 rounded-[2px] bg-white p-[2px]" aria-hidden>
                <div className="grid h-[20px] w-[20px] grid-cols-5 grid-rows-5 gap-[0.5px]">
                  {QR_CELLS.map((filled, index) => (
                    <span key={index} className={filled ? "bg-ink" : "bg-white"} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <motion.div
          className="pointer-events-none absolute z-20"
          style={{ width: "21%", left: "55%", top: "24%" }}
          animate={
            scanning
              ? { x: "0%", y: "6%", rotate: -4, opacity: 1 }
              : { x: "85%", y: "92%", rotate: 16, opacity: 0.2 }
          }
          transition={{ duration: 1.5, ease: "easeInOut" }}
        >
          <div className="relative rounded-[18px] border-[3px] border-[#2b2018] bg-[#12100e] p-1.5 shadow-[0_20px_40px_rgba(0,0,0,0.6)]">
            <span className="absolute left-1/2 top-1 h-1 w-8 -translate-x-1/2 rounded-full bg-white/25" />
            <div className="relative overflow-hidden rounded-[12px]" style={{ aspectRatio: "9 / 16" }}>
              <video
                className="h-full w-full object-cover"
                src={AR_VIDEO}
                poster={PRINT_PHOTO}
                autoPlay
                loop
                muted
                playsInline
              />
              <span
                className="absolute inset-3 rounded-[8px] border border-white/60"
                style={{ opacity: scanning ? 1 : 0.35 }}
                aria-hidden
              />
              <div className="absolute inset-x-2 bottom-2 flex items-center gap-1.5">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-brand text-white">
                  <Volume2 size={10} />
                </span>
                <span className="grid h-5 w-5 place-items-center rounded-full border border-white/30 text-white/80">
                  <Heart size={10} />
                </span>
              </div>
            </div>
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand px-2.5 py-1 text-[9px] font-semibold text-white">
              Video kỷ niệm đang phát
            </span>
          </div>

          <span
            className="absolute -bottom-14 left-1/2 h-28 w-12 -translate-x-1/2 rounded-t-[26px]"
            style={{ background: "linear-gradient(180deg,#e0b48c,#a97a52)" }}
            aria-hidden
          />
        </motion.div>

        <div className="pointer-events-none absolute left-4 top-4 z-30 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-brand animate-soft-pulse" />
          <span className="spec text-[9px] text-white/55">
            {scanning ? "Artivive đã nhận diện ảnh in" : "Đang nhận diện ảnh in"}
          </span>
        </div>

        <div className="pointer-events-none absolute right-4 top-4 z-30 hidden items-center gap-1.5 spec text-[9px] text-white/45 sm:flex">
          <ScanLine size={11} />
          Rê chuột để quét
        </div>
      </div>

      <p className="mt-3 text-center spec text-[10px] text-muted">
        Ảnh in đứng yên trên giấy · mở ứng dụng Artivive hướng vào ảnh là video kỷ niệm chạy trên điện thoại
      </p>
    </div>
  );
}
