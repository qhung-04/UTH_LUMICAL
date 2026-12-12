"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Cake,
  Film,
  Heart,
  Loader2,
  Lock,
  Mic,
  Music,
  Pause,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from "lucide-react";
import { MONTH_LABELS } from "@/lib/constants";
import { Logo } from "@/components/Logo";
import { cx, formatDate, isUnlocked, monthLabel } from "@/lib/utils";
import type { ArMonth, ArProject, ArSpecialDate, ArView, TarotResult } from "./ArTypes";
import { YearRecap } from "./YearRecap";

const ICONS: Record<string, typeof Heart> = { heart: Heart, cake: Cake, star: Star, sparkles: Sparkles };

function FloatingFrame({ children, accentColor }: { children: React.ReactNode; accentColor: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      animate={reduceMotion ? undefined : { y: [0, -8, 0], rotate: [0, -0.4, 0] }}
      transition={reduceMotion ? undefined : { duration: 6, repeat: Infinity, ease: "easeInOut" }}
      className="relative mx-auto w-full max-w-md"
      data-testid="ar-frame"
    >
      <span
        className="pointer-events-none absolute -bottom-8 left-1/2 h-10 w-[85%] -translate-x-1/2 rounded-[50%] bg-ink/20 blur-xl"
        aria-hidden
      />
      <div
        className="relative overflow-hidden rounded-[18px] border-[6px] border-white bg-white shadow-[0_28px_60px_-20px_rgba(42,35,28,0.45)]"
        style={{ outline: "1px solid " + accentColor + "33" }}
      >
        {children}
      </div>
    </motion.div>
  );
}

function SpecialDateCard({ date, year, accentColor }: { date: ArSpecialDate; year: number; accentColor: string }) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const unlocked = isUnlocked(date.unlockAt);
  const Icon = ICONS[date.icon] ?? Heart;

  if (!unlocked && date.unlockAt) {
    return (
      <div className="rounded-md border border-dashed border-line bg-soft p-5 text-center" data-testid="date-locked">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-white text-brand shadow-[var(--shadow-soft)]">
          <Lock size={20} />
        </span>
        <p className="mt-3 text-[15px] font-semibold text-ink">{date.title}</p>
        <p className="mt-1.5 text-[14px] leading-relaxed text-body">
          Hẹn tới ngày {formatDate(date.unlockAt)} để mở khóa bí mật ngày đặc biệt!!
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-md border border-line bg-white" data-testid="date-open">
      {date.photoUrl && <img src={date.photoUrl} alt={date.title} className="aspect-[4/3] w-full object-cover" />}
      <div className="p-4">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white" style={{ backgroundColor: accentColor }}>
            <Icon size={15} />
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-ink">{date.title}</p>
            <p className="spec text-muted">
              {String(date.day).padStart(2, "0")}/{String(date.month).padStart(2, "0")}/{year}
            </p>
          </div>
        </div>
        {date.note && <p className="mt-3 text-[14px] leading-relaxed text-body">{date.note}</p>}
        {date.audioUrl && (
          <>
            <button
              type="button"
              onClick={() => {
                const audio = audioRef.current;
                if (!audio) return;
                if (playing) {
                  audio.pause();
                  setPlaying(false);
                } else {
                  audio.play().catch(() => undefined);
                  setPlaying(true);
                }
              }}
              className="btn btn-brand btn-sm mt-3"
            >
              {playing ? <Pause size={13} /> : <Mic size={13} />}
              {playing ? "Đang phát ghi âm" : "Nghe ghi âm"}
            </button>
            <audio ref={audioRef} src={date.audioUrl} onEnded={() => setPlaying(false)} />
          </>
        )}
      </div>
    </div>
  );
}

function DailyTarot({ token }: { token: string }) {
  const [card, setCard] = useState<TarotResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function draw() {
    setLoading(true);
    const response = await fetch("/api/tarot?token=" + encodeURIComponent(token));
    const result = await response.json();
    setCard(result.data);
    setLoading(false);
  }

  return (
    <div className="p-6 text-center" data-testid="tarot-panel">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-brand">
        <Sparkles size={20} />
      </span>
      <p className="mt-4 font-display text-[22px] font-bold text-ink">Quẻ Tarot hôm nay</p>
      <p className="mt-1.5 text-[14px] text-muted">Mỗi ngày một lá bài, cùng một thông điệp cho cả ngày.</p>

      <AnimatePresence mode="wait">
        {card ? (
          <motion.div
            key={card.name}
            initial={{ opacity: 0, rotateY: 90 }}
            animate={{ opacity: 1, rotateY: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-6 flex gap-5 text-left"
          >
            <img src={card.imageUrl} alt={card.name} className="h-40 w-28 shrink-0 rounded-md border border-line object-cover" />
            <div className="min-w-0">
              <p className="font-bold text-xl text-ink">{card.name}</p>
              <p className="mt-1 spec text-brand">{card.keyword}</p>
              <p className="mt-3 text-[14.5px] italic leading-relaxed text-body">{card.message}</p>
              {card.day && <p className="mt-3 spec text-muted">Quẻ của ngày {formatDate(card.day)}</p>}
            </div>
          </motion.div>
        ) : (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6">
            <button type="button" onClick={draw} disabled={loading} className="btn btn-brand">
              {loading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
              Rút quẻ hôm nay
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ArViewer({
  project,
  months,
  specialDates,
  initialView = "month",
  initialMonth = null,
}: {
  project: ArProject;
  months: ArMonth[];
  specialDates: ArSpecialDate[];
  initialView?: ArView;
  initialMonth?: number | null;
}) {
  const now = new Date();
  const defaultMonth = initialMonth ?? (project.year === now.getFullYear() ? now.getMonth() + 1 : 1);

  const [view, setView] = useState<ArView>(initialView);
  const [activeMonth, setActiveMonth] = useState(defaultMonth);
  const [muted, setMuted] = useState(true);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [hearts, setHearts] = useState(0);
  const [heartBurst, setHeartBurst] = useState<number[]>([]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const voiceRef = useRef<HTMLAudioElement>(null);

  const current = months.find((month) => month.month === activeMonth) ?? months[0];
  const monthDates = specialDates
    .filter((date) => date.month === activeMonth)
    .sort((a, b) => a.day - b.day);

  useEffect(() => {
    fetch("/api/scan-log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: project.shareToken,
        month: view === "month" ? activeMonth : undefined,
        device: typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 160) : undefined,
      }),
    }).catch(() => undefined);
  }, [project.shareToken, activeMonth, view]);

  function toggleVoice() {
    const audio = voiceRef.current;
    if (!audio) return;
    if (voicePlaying) {
      audio.pause();
      setVoicePlaying(false);
    } else {
      audio.play().catch(() => undefined);
      setVoicePlaying(true);
    }
  }

  async function sendHeart() {
    const id = Date.now();
    setHeartBurst((prev) => [...prev, id]);
    setTimeout(() => setHeartBurst((prev) => prev.filter((item) => item !== id)), 1400);

    const response = await fetch("/api/reactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: project.shareToken, month: activeMonth }),
    });
    const result = await response.json();
    if (result?.data?.total) setHearts(result.data.total);
  }

  return (
    <div className="stripe-bg min-h-screen">
      <header className="border-b border-line bg-white/85 backdrop-blur">
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 text-ink" aria-label="Về trang chủ">
            <ArrowLeft size={16} />
            <Logo href={null} size={26} />
          </Link>
          <div className="min-w-0 flex-1 text-center">
            <p className="truncate text-[15px] font-bold text-ink">{project.title}</p>
            <p className="spec text-muted">
              {project.templateName} · {project.year}
            </p>
          </div>
          <span className="w-16" aria-hidden />
        </div>
      </header>

      <div className="border-b border-line bg-white/70">
        <div className="container-x flex gap-1.5 overflow-x-auto no-scrollbar py-2.5">
          <button
            type="button"
            onClick={() => setView("tarot")}
            className={cx("chip shrink-0", view === "tarot" && "chip-active")}
            data-testid="view-tarot"
          >
            <Sparkles size={12} className="mr-1 inline" />
            Bìa trước
          </button>
          {months.map((month) => (
            <button
              key={month.month}
              type="button"
              onClick={() => {
                setView("month");
                setActiveMonth(month.month);
              }}
              className={cx("chip shrink-0", view === "month" && activeMonth === month.month && "chip-active")}
            >
              {String(month.month).padStart(2, "0")}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setView("recap")}
            className={cx("chip shrink-0", view === "recap" && "chip-active")}
            data-testid="view-recap"
          >
            <Film size={12} className="mr-1 inline" />
            Bìa sau
          </button>
        </div>
      </div>

      <main className="container-x py-10 pb-24">
        <AnimatePresence mode="wait">
          {view === "tarot" && (
            <motion.div key="tarot" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <FloatingFrame accentColor={project.accentColor}>
                <DailyTarot token={project.shareToken} />
              </FloatingFrame>
            </motion.div>
          )}

          {view === "recap" && (
            <motion.div key="recap" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <FloatingFrame accentColor={project.accentColor}>
                <div className="p-5" data-testid="recap-panel">
                  <div className="grid grid-cols-3 gap-1.5">
                    {months.map((month) => (
                      <div key={month.month} className="aspect-square overflow-hidden rounded-[4px] bg-soft">
                        {month.imageUrl ? (
                          <img src={month.imageUrl} alt={MONTH_LABELS[month.month - 1]} className="h-full w-full object-cover" />
                        ) : (
                          <span className="grid h-full place-items-center text-[11px] font-semibold text-muted">{month.month}</span>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="mt-5 font-display text-[20px] font-bold text-ink">Một năm của {project.recipientName || "bạn"}</p>
                  <p className="mt-1 text-[14px] text-muted">
                    {project.coverMessage || "Toàn bộ khoảnh khắc trong năm, chiếu lại thành một đoạn phim ngắn."}
                  </p>
                  <div className="mt-4">
                    <YearRecap months={months} year={project.year} musicUrl={project.recapMusicUrl} light autoOpen={initialView === "recap"} />
                  </div>
                </div>
              </FloatingFrame>
            </motion.div>
          )}

          {view === "month" && (
            <motion.div key={"month-" + activeMonth} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <FloatingFrame accentColor={project.accentColor}>
                <div className="relative bg-soft">
                  {current?.videoUrl ? (
                    <video
                      ref={videoRef}
                      src={current.videoUrl}
                      poster={current.imageUrl ?? undefined}
                      autoPlay
                      loop
                      playsInline
                      muted={muted}
                      className="aspect-[3/4] w-full object-cover"
                    />
                  ) : current?.imageUrl ? (
                    <img src={current.imageUrl} alt={monthLabel(activeMonth)} className="aspect-[3/4] w-full object-cover" />
                  ) : (
                    <div className="grid aspect-[3/4] w-full place-items-center text-muted">
                      <p className="spec">Tháng này chưa có ảnh hay video</p>
                    </div>
                  )}

                  <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[12px] font-semibold text-ink shadow-[var(--shadow-soft)]">
                    {monthLabel(activeMonth)} · {project.year}
                  </div>

                  <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-ink/60 to-transparent px-4 pb-3 pt-8">
                    {current?.videoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setMuted((value) => !value);
                          if (videoRef.current) videoRef.current.muted = !muted;
                        }}
                        className="grid h-10 w-10 place-items-center rounded-full bg-white/90 text-ink"
                        aria-label={muted ? "Bật tiếng" : "Tắt tiếng"}
                      >
                        {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                      </button>
                    )}
                    {current?.audioUrl && (
                      <button
                        type="button"
                        onClick={toggleVoice}
                        className="flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-white"
                      >
                        {voicePlaying ? <Pause size={14} /> : <Mic size={14} />}
                        <span className="spec">{voicePlaying ? "Đang phát" : "Nghe lời nhắn"}</span>
                      </button>
                    )}
                    {current?.spotifyUrl && (
                      <a
                        href={current.spotifyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="grid h-10 w-10 place-items-center rounded-full bg-white/90 text-ink"
                        aria-label="Mở bài hát trên Spotify"
                      >
                        <Music size={15} />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={sendHeart}
                      className="relative ml-auto grid h-10 w-10 place-items-center rounded-full bg-white/90 text-brand"
                      aria-label="Thả tim"
                    >
                      <Heart size={16} />
                      <AnimatePresence>
                        {heartBurst.map((id) => (
                          <motion.span
                            key={id}
                            initial={{ opacity: 1, y: 0, scale: 0.6 }}
                            animate={{ opacity: 0, y: -70, scale: 1.4 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1.3 }}
                            className="pointer-events-none absolute text-brand"
                          >
                            <Heart size={18} fill="currentColor" />
                          </motion.span>
                        ))}
                      </AnimatePresence>
                    </button>
                  </div>
                  {current?.audioUrl && <audio ref={voiceRef} src={current.audioUrl} onEnded={() => setVoicePlaying(false)} />}
                </div>

                <div className="space-y-4 p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-[14px] font-semibold text-ink">Ngày kỷ niệm tháng này</p>
                    {hearts > 0 && <p className="spec text-muted">{hearts} lượt thả tim</p>}
                  </div>

                  {monthDates.length === 0 ? (
                    <div className="rounded-md border border-dashed border-line bg-soft p-5 text-center" data-testid="date-empty">
                      <Sparkles size={22} className="mx-auto text-star" />
                      <p className="mt-3 text-[14.5px] leading-relaxed text-body">
                        Tháng này bạn không có ngày kỷ niệm nào cả. Hãy ra ngoài và tạo thêm thật nhiều khoảnh khắc đáng
                        nhớ nhé! ✨
                      </p>
                    </div>
                  ) : (
                    monthDates.map((date) => (
                      <SpecialDateCard key={date.id} date={date} year={project.year} accentColor={project.accentColor} />
                    ))
                  )}
                </div>
              </FloatingFrame>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mx-auto mt-12 max-w-md text-center text-[13px] leading-relaxed text-muted">
          Quét mã QR ở góc tờ lịch để mở đúng tháng đang cầm trên tay. Với hiệu ứng video chạy ngay trên ảnh in, hãy
          dùng ứng dụng Artivive.
        </p>
      </main>
    </div>
  );
}
