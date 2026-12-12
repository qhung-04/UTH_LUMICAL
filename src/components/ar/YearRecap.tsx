"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Film, Pause, Play, X } from "lucide-react";
import { MONTH_LABELS } from "@/lib/constants";
import type { ArMonth } from "./ArTypes";

export function YearRecap({
  months,
  year,
  musicUrl,
  light = false,
  autoOpen = false,
}: {
  months: ArMonth[];
  year: number;
  musicUrl: string | null;
  light?: boolean;
  autoOpen?: boolean;
}) {
  const [open, setOpen] = useState(autoOpen);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);

  const frames = months.filter((month) => month.imageUrl);

  useEffect(() => {
    if (!open || !playing || frames.length === 0) return;
    const timer = setInterval(() => setIndex((prev) => (prev + 1) % frames.length), 2600);
    return () => clearInterval(timer);
  }, [open, playing, frames.length]);

  useEffect(() => {
    if (!open) {
      audioRef.current?.pause();
      return;
    }
    if (playing) audioRef.current?.play().catch(() => undefined);
    else audioRef.current?.pause();
  }, [open, playing]);

  if (frames.length === 0) return null;

  const frame = frames[index];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={light ? "btn btn-brand w-full" : "btn btn-ghost btn-sm w-full border-white/20 text-white"}
      >
        <Film size={14} />
        Xem lại hành trình năm {year}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black"
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={frame.month}
                src={frame.imageUrl ?? ""}
                alt={MONTH_LABELS[frame.month - 1]}
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.1 }}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </AnimatePresence>

            <div className="absolute inset-x-0 bottom-0 bg-black/55 p-6 pb-10">
              <p className="spec text-star">
                {MONTH_LABELS[frame.month - 1]} · {year}
              </p>
              <p className="mt-2 font-bold text-2xl text-white">{frame.caption || "Một khoảnh khắc của năm nay"}</p>
              {frame.wishText && (
                <p className="mt-2 font-bold text-[15px] italic text-white/65">“{frame.wishText}”</p>
              )}

              <div className="mt-5 flex gap-1">
                {frames.map((item, position) => (
                  <span
                    key={item.month}
                    className={ "h-0.5 flex-1 " + (position === index ? "bg-star" : "bg-white/25")}
                  />
                ))}
              </div>
            </div>

            <div className="absolute right-4 top-4 flex gap-2">
              <button
                type="button"
                onClick={() => setPlaying((value) => !value)}
                className="grid h-10 w-10 place-items-center rounded-full border border-white/25 text-white"
                aria-label={playing ? "Tạm dừng" : "Tiếp tục"}
              >
                {playing ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-10 w-10 place-items-center rounded-full border border-white/25 text-white"
                aria-label="Đóng"
              >
                <X size={16} />
              </button>
            </div>

            {musicUrl && <audio ref={audioRef} src={musicUrl} loop />}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
