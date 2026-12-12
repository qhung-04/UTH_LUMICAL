"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Cake,
  Check,
  Heart,
  Loader2,
  Lock,
  Mic,
  Music,
  Plus,
  ScanLine,
  Sparkles,
  Star,
  Trash2,
  VolumeX,
  X,
} from "lucide-react";
import { CalendarCard } from "@/components/CalendarCard";
import { DesignSteps } from "@/components/DesignSteps";
import { useConfirm } from "@/components/ConfirmDialog";
import { StudioCoverTab } from "@/components/StudioCoverTab";
import { StudioDesignTab, type DesignState } from "@/components/StudioDesignTab";
import { UploadField } from "@/components/UploadField";
import { AudioRecorder } from "@/components/AudioRecorder";
import { MONTH_LABELS } from "@/lib/constants";
import { cx, formatDate, monthLabel } from "@/lib/utils";

export type StudioMonth = {
  month: number;
  imageUrl: string | null;
  imageUrl2: string | null;
  imageUrl3: string | null;
  imageUrl4: string | null;
  videoUrl: string | null;
  videoHasAudio: boolean;
  audioUrl: string | null;
  spotifyUrl: string | null;
};

export type StudioSpecialDate = {
  id: string;
  month: number;
  day: number;
  title: string;
  note: string | null;
  photoUrl: string | null;
  audioUrl: string | null;
  unlockAt: string | null;
  icon: string;
};

export type StudioProject = {
  id: string;
  title: string;
  year: number;
  status: string;
  shareToken: string;
  templateName: string;
  accentColor: string;
  paperColor: string;
  layout: string;
  orientation: string;
  showLunar: boolean;
  woodBase: string;
  fontFamily: string;
  numeralStyle: string;
  accentColor2: string | null;
};

const TABS = [
  { key: "cover", label: "Trang bìa", step: 2 },
  { key: "months", label: "12 tháng", step: 3 },
  { key: "design", label: "Kiểu lịch", step: 4 },
  { key: "dates", label: "Ngày kỷ niệm", step: 4 },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const ICONS: Record<string, typeof Heart> = { heart: Heart, cake: Cake, star: Star, sparkles: Sparkles };

export function StudioEditor({
  project,
  months: initialMonths,
  specialDates: initialDates,
  origin,
}: {
  project: StudioProject;
  months: StudioMonth[];
  specialDates: StudioSpecialDate[];
  origin: string;
}) {
  const [tab, setTab] = useState<TabKey>("cover");
  const [months, setMonths] = useState(initialMonths);
  const [dates, setDates] = useState(initialDates);
  const [active, setActive] = useState(1);
  const [design, setDesign] = useState<DesignState>({
    layout: project.layout,
    accentColor: project.accentColor,
    paperColor: project.paperColor,
    showLunar: project.showLunar,
    woodBase: project.woodBase,
    fontFamily: project.fontFamily,
    numeralStyle: project.numeralStyle,
    accentColor2: project.accentColor2,
  });
  const [saving, setSaving] = useState(false);
  const [spotifyError, setSpotifyError] = useState<string | null>(null);
  const [spotifyInfo, setSpotifyInfo] = useState<string | null>(null);
  const [spotifyChecking, setSpotifyChecking] = useState(false);

  const current = months.find((month) => month.month === active)!;
  const extraPhotoCount =
    design.layout === "PHOTO_SPLIT" ? 1 : design.layout === "STRIP_FILM" ? 2 : design.layout === "GRID_QUARTER" ? 3 : 0;
  const filled = months.filter((month) => month.imageUrl).length;
  const tabIndex = TABS.findIndex((item) => item.key === tab);
  const scanUrl = origin + "/scan/" + project.shareToken;

  const videoLocksAudio = Boolean(current.videoUrl && current.videoHasAudio);
  const spotifyLocked = videoLocksAudio || Boolean(current.audioUrl);
  const recordLocked = videoLocksAudio || Boolean(current.spotifyUrl);

  const highlightMap = useMemo(() => {
    const map = new Map<number, number[]>();
    dates.forEach((date) => {
      map.set(date.month, [...(map.get(date.month) ?? []), date.day]);
    });
    return map;
  }, [dates]);

  useEffect(() => {
    setSpotifyError(null);
    setSpotifyInfo(null);
  }, [active]);

  async function saveMonth(month: number, patch: Partial<StudioMonth>) {
    setMonths((prev) => prev.map((item) => (item.month === month ? { ...item, ...patch } : item)));
    setSaving(true);
    await fetch("/api/projects/" + project.id + "/months", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ month, ...patch }),
    });
    setSaving(false);
  }

  async function checkSpotify(raw: string) {
    if (!raw) {
      setSpotifyError(null);
      setSpotifyInfo(null);
      await saveMonth(active, { spotifyUrl: null });
      return;
    }
    setSpotifyChecking(true);
    setSpotifyError(null);
    setSpotifyInfo(null);
    const response = await fetch("/api/spotify-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: raw }),
    });
    const result = await response.json();
    setSpotifyChecking(false);
    if (!response.ok) {
      setSpotifyError(result.message || "Không kiểm tra được link Spotify");
      return;
    }
    setSpotifyInfo(result.data.title ? "Đã kiểm tra: " + result.data.title : "Link Spotify hợp lệ");
    await saveMonth(active, { spotifyUrl: result.data.canonicalUrl });
  }

  function goTo(nextTab: TabKey) {
    setTab(nextTab);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div>
      <div className="sticky top-[68px] z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="container-x flex flex-wrap items-center gap-4 py-4">
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold text-xl leading-tight">{project.title}</p>
            <p className="spec text-muted">
              {project.templateName} · {project.year} · {filled}/12 tháng có ảnh
              {saving && <span className="ml-2 text-brand">đang lưu…</span>}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href={scanUrl} className="btn btn-ghost btn-sm">
              <ScanLine size={14} />
              <span className="hidden sm:inline">Trang quét AR</span>
            </Link>
            <Link href={"/checkout/" + project.id} className="btn btn-brand btn-sm">
              Xem trước 3D
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        <div className="container-x pb-3">
          <DesignSteps current={TABS[tabIndex].step} />
        </div>

        <div className="container-x flex gap-1 overflow-x-auto no-scrollbar">
          {TABS.map((item, index) => (
            <button
              key={item.key}
              type="button"
              onClick={() => goTo(item.key)}
              className={cx(
                "relative shrink-0 px-4 py-3 spec text-[10px] transition-colors",
                tab === item.key ? "text-ink" : "text-muted hover:text-ink",
              )}
              data-testid={"studio-tab-" + item.key}
            >
              {index + 1}. {item.label}
              {tab === item.key && (
                <motion.span layoutId="studio-tab" className="absolute inset-x-0 bottom-0 h-0.5 bg-brand" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="container-x py-10">
        <AnimatePresence mode="wait">
          {tab === "cover" && (
            <motion.div
              key="cover"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              <StudioCoverTab
                title={project.title}
                year={project.year}
                templateName={project.templateName}
                accentColor={design.accentColor}
                paperColor={design.paperColor}
                months={months.map((month) => ({ month: month.month, imageUrl: month.imageUrl }))}
                scanUrl={scanUrl}
              />
            </motion.div>
          )}

          {tab === "months" && (
            <motion.div
              key="months"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="grid gap-10 lg:grid-cols-[1fr_420px]"
            >
              <div>
                <p className="spec text-muted">Chọn một tháng để tải ảnh in, video AR và âm thanh</p>
                <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                  {months.map((month) => (
                    <button
                      key={month.month}
                      type="button"
                      onClick={() => setActive(month.month)}
                      className={cx(
                        "group text-left transition-transform",
                        active === month.month ? "" : "hover:-translate-y-1",
                      )}
                    >
                      <div className={cx("border-2", active === month.month ? "border-brand" : "border-transparent")}>
                        <CalendarCard
                          month={month.month}
                          year={project.year}
                          imageUrl={month.imageUrl}
                          secondImageUrl={month.imageUrl2}
                          thirdImageUrl={month.imageUrl3}
                          fourthImageUrl={month.imageUrl4}
                          accentColor={design.accentColor}
                          paperColor={design.paperColor}
                          templateName={project.templateName}
                          layout={design.layout}
                          orientation={project.orientation}
                          showLunar={design.showLunar}
                          fontFamily={design.fontFamily}
                          numeralStyle={design.numeralStyle}
                          accentColor2={design.accentColor2}
                          highlightDays={highlightMap.get(month.month) ?? []}
                          compact
                          showQr={false}
                          qrValue={scanUrl + "?m=" + month.month}
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between spec text-muted">
                        <span>{MONTH_LABELS[month.month - 1]}</span>
                        <span className="flex items-center gap-1">
                          {month.videoUrl && <span className="h-1.5 w-1.5 bg-success" title="Có video" />}
                          {month.audioUrl && <span className="h-1.5 w-1.5 bg-brand" title="Có ghi âm" />}
                          {month.spotifyUrl && <Music size={9} />}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:sticky lg:top-44 lg:self-start">
                <div className="border border-line bg-white rounded-md">
                  <div className="border-b border-line px-5 py-4">
                    <p className="font-bold text-xl">{monthLabel(active)}</p>
                    <p className="spec text-muted">Ảnh in, video AR và âm thanh của tờ này</p>
                  </div>

                  <div className="space-y-6 p-5">
                    <UploadField
                      label="Ảnh in trên thẻ"
                      hint="JPG hoặc PNG, tối thiểu 1500 × 2000 px"
                      accept="image/*"
                      kind="image"
                      folder={"projects/" + project.id + "/photos"}
                      value={current.imageUrl}
                      onChange={(url) => saveMonth(active, { imageUrl: url })}
                      preview="image"
                      minWidth={1500}
                      minHeight={2000}
                    />

                    {extraPhotoCount > 0 &&
                      Array.from({ length: extraPhotoCount }, (_, index) => {
                        const field = (["imageUrl2", "imageUrl3", "imageUrl4"] as const)[index];
                        return (
                          <UploadField
                            key={field}
                            label={"Ảnh ghép thứ " + (index + 2)}
                            hint="Bố cục đang chọn cần nhiều ảnh khác nhau"
                            accept="image/*"
                            kind="image"
                            folder={"projects/" + project.id + "/photos"}
                            value={current[field]}
                            onChange={(url) => saveMonth(active, { [field]: url })}
                            preview="image"
                            minWidth={1500}
                            minHeight={2000}
                          />
                        );
                      })}

                    <UploadField
                      label="Video hiện khi quét AR"
                      hint="MP4 hoặc MOV, tỉ lệ 9:16 hoặc 3:4, dài 15–60 giây"
                      accept="video/*"
                      kind="video"
                      folder={"projects/" + project.id + "/videos"}
                      value={current.videoUrl}
                      onChange={(url) => saveMonth(active, url ? { videoUrl: url } : { videoUrl: null, videoHasAudio: false })}
                      onMeta={(meta) => saveMonth(active, { videoHasAudio: meta.hasAudio === true })}
                      preview="video"
                    />

                    {current.videoUrl && (
                      <p
                        className={cx(
                          "flex items-start gap-2 rounded-md border px-3.5 py-2.5 text-[13px]",
                          videoLocksAudio ? "border-brand/35 bg-brand/6 text-brand" : "border-line bg-soft text-muted",
                        )}
                      >
                        {videoLocksAudio ? <VolumeX size={14} className="mt-0.5 shrink-0" /> : <Mic size={14} className="mt-0.5 shrink-0" />}
                        {videoLocksAudio
                          ? "Video này đã có sẵn âm thanh nên Spotify và ghi âm được khóa để tránh chồng tiếng."
                          : "Video không có tiếng. Bạn chọn một trong hai: gắn link Spotify hoặc ghi âm lời nhắn."}
                      </p>
                    )}

                    <div className={cx("rounded-md border border-line p-4", recordLocked && "opacity-60")}>
                      <p className="field-label mb-3">Ghi âm lời nhắn</p>
                      <AudioRecorder
                        value={current.audioUrl}
                        onChange={(url) => saveMonth(active, { audioUrl: url })}
                        folder={"projects/" + project.id + "/voice"}
                        disabled={recordLocked}
                      />
                      {recordLocked && !videoLocksAudio && (
                        <p className="mt-2 spec text-muted">Đang dùng Spotify cho tháng này. Gỡ link Spotify nếu muốn ghi âm.</p>
                      )}
                      {!recordLocked && (
                        <div className="mt-3 border-t border-line pt-3">
                          <UploadField
                            label="Hoặc tải tệp lên từ máy"
                            hint="MP3, WAV hoặc M4A · tối đa 120 giây"
                            accept="audio/*"
                            kind="video"
                            folder={"projects/" + project.id + "/voice"}
                            value={null}
                            onChange={(url) => saveMonth(active, { audioUrl: url })}
                            preview="none"
                            maxSeconds={120}
                          />
                        </div>
                      )}
                    </div>

                    <div className={cx(spotifyLocked && "opacity-60")}>
                      <label className="field-label" htmlFor="spotify">
                        <Music size={11} className="mr-1 inline" />
                        Liên kết Spotify
                      </label>
                      <input
                        id="spotify"
                        className="field"
                        disabled={spotifyLocked}
                        value={current.spotifyUrl ?? ""}
                        onChange={(event) =>
                          setMonths((prev) =>
                            prev.map((item) =>
                              item.month === active ? { ...item, spotifyUrl: event.target.value } : item,
                            ),
                          )
                        }
                        onBlur={(event) => checkSpotify(event.target.value.trim())}
                        placeholder="https://open.spotify.com/track/..."
                      />
                      {spotifyChecking && (
                        <p className="mt-1.5 flex items-center gap-1.5 spec text-muted">
                          <Loader2 size={11} className="animate-spin" />
                          Đang kiểm tra bản quyền trên Spotify…
                        </p>
                      )}
                      {spotifyError && <p className="mt-1.5 spec text-brand">{spotifyError}</p>}
                      {spotifyInfo && !spotifyError && (
                        <p className="mt-1.5 flex items-center gap-1.5 spec text-success">
                          <Check size={11} />
                          {spotifyInfo}
                        </p>
                      )}
                      {spotifyLocked && !videoLocksAudio && (
                        <p className="mt-1.5 spec text-muted">Đang dùng ghi âm cho tháng này. Gỡ ghi âm nếu muốn gắn Spotify.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {tab === "design" && (
            <motion.div
              key="design"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              <StudioDesignTab
                projectId={project.id}
                year={project.year}
                templateName={project.templateName}
                orientation={project.orientation}
                previewImage={months.find((item) => item.imageUrl)?.imageUrl ?? null}
                previewImages={months.filter((item) => item.imageUrl).slice(0, 4).map((item) => item.imageUrl)}
                value={design}
                onChange={setDesign}
              />
            </motion.div>
          )}

          {tab === "dates" && (
            <motion.div
              key="dates"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              <SpecialDatesTab projectId={project.id} dates={dates} setDates={setDates} year={project.year} />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          {tabIndex === 0 ? (
            <Link href="/tai-khoan#bo-lich" className="btn btn-outline">
              <ArrowLeft size={15} />
              Bộ lịch của tôi
            </Link>
          ) : (
            <button type="button" className="btn btn-outline" onClick={() => goTo(TABS[tabIndex - 1].key)}>
              <ArrowLeft size={15} />
              Quay lại
            </button>
          )}

          <p className="hidden text-[13px] text-muted md:block">
            Mọi thay đổi được lưu tự động, quay lại bước nào dữ liệu vẫn còn nguyên.
          </p>

          {tabIndex === TABS.length - 1 ? (
            <Link href={"/checkout/" + project.id} className="btn btn-brand" data-testid="studio-next">
              Tiếp tục xem trước 3D
              <ArrowRight size={15} />
            </Link>
          ) : (
            <button type="button" className="btn btn-brand" onClick={() => goTo(TABS[tabIndex + 1].key)} data-testid="studio-next">
              Tiếp tục
              <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function SpecialDatesTab({
  projectId,
  dates,
  setDates,
  year,
}: {
  projectId: string;
  dates: StudioSpecialDate[];
  setDates: React.Dispatch<React.SetStateAction<StudioSpecialDate[]>>;
  year: number;
}) {
  const emptyForm = { month: 1, day: 1, title: "", note: "", icon: "heart", photoUrl: "", audioUrl: "", unlockAt: "" };
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const { confirm: askConfirm, dialog: confirmDialog } = useConfirm();

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [modalOpen]);

  async function add(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const response = await fetch("/api/projects/" + projectId + "/special-dates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, unlockAt: form.unlockAt || null }),
    });
    const result = await response.json();

    if (!response.ok) setError(result.message || "Không thêm được ngày kỷ niệm");
    else {
      setDates((prev) => [...prev, { ...result.data, unlockAt: result.data.unlockAt ?? null }]);
      setForm({ ...emptyForm, month: form.month });
      setModalOpen(false);
    }
    setLoading(false);
  }

  async function remove(id: string) {
    const agreed = await askConfirm({
      title: "Xóa ngày kỷ niệm này?",
      message: "Ngày này sẽ không còn phát sáng trên tờ lịch in lẫn trang quét AR. Thao tác không thể hoàn tác.",
    });
    if (!agreed) return;
    setDates((prev) => prev.filter((item) => item.id !== id));
    await fetch("/api/projects/" + projectId + "/special-dates?dateId=" + id, { method: "DELETE" });
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl">Ngày kỷ niệm</h2>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted">
            Đánh dấu ngày, thêm ảnh, viết nhật ký ngắn và ghi âm tối đa 30 giây. Đặt ngày hẹn mở khóa nếu muốn người
            nhận chờ tới đúng ngày mới xem được bí mật.
          </p>
        </div>

        <button type="button" className="btn btn-brand shrink-0" onClick={() => setModalOpen(true)} data-testid="add-special-date">
          <Plus size={15} />
          Thêm ngày kỷ niệm
        </button>
      </div>

      {dates.length === 0 ? (
        <p className="mt-8 border border-dashed border-line px-5 py-10 text-center text-sm text-muted rounded-md">
          Chưa có ngày kỷ niệm nào. Bấm “Thêm ngày kỷ niệm” để mở khung nhập.
        </p>
      ) : (
        <div className="mt-7 border border-line rounded-md">
          {dates
            .slice()
            .sort((a, b) => a.month - b.month || a.day - b.day)
            .map((date) => {
              const Icon = ICONS[date.icon] ?? Heart;
              return (
                <div key={date.id} className="flex items-start gap-4 border-b border-line px-5 py-4 last:border-b-0">
                  <span className="grid h-10 w-10 shrink-0 place-items-center border border-line text-brand">
                    <Icon size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{date.title}</p>
                    <p className="spec text-muted">
                      {String(date.day).padStart(2, "0")}/{String(date.month).padStart(2, "0")}/{year}
                    </p>
                    {date.note && <p className="mt-1.5 text-sm text-muted">{date.note}</p>}
                    <div className="mt-2 flex flex-wrap gap-3 spec text-muted">
                      {date.audioUrl && (
                        <span className="flex items-center gap-1 text-brand">
                          <Mic size={10} />
                          Có ghi âm
                        </span>
                      )}
                      {date.unlockAt && (
                        <span className="flex items-center gap-1">
                          <Lock size={10} />
                          Mở khóa {formatDate(date.unlockAt)}
                        </span>
                      )}
                    </div>
                  </div>
                  {date.photoUrl && (
                    <img src={date.photoUrl} alt={date.title} className="h-12 w-16 border border-line object-cover" />
                  )}
                  <button
                    type="button"
                    onClick={() => remove(date.id)}
                    className="shrink-0 text-muted transition-colors hover:text-brand"
                    aria-label={"Xóa " + date.title}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              );
            })}
        </div>
      )}

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            className="fixed inset-0 z-[80] grid place-items-center bg-ink/45 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            role="presentation"
          >
            <motion.form
              onSubmit={add}
              onClick={(event) => event.stopPropagation()}
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="max-h-[88vh] w-full max-w-lg space-y-5 overflow-y-auto rounded-md border border-line bg-white p-6"
              role="dialog"
              aria-modal="true"
              aria-label="Thêm ngày kỷ niệm"
            >
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-xl">Thêm ngày kỷ niệm</h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="text-muted transition-colors hover:text-ink"
                  aria-label="Đóng"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="field-label" htmlFor="sd-month">
                    Tháng
                  </label>
                  <select
                    id="sd-month"
                    className="field"
                    value={form.month}
                    onChange={(event) => setForm({ ...form, month: Number(event.target.value) })}
                  >
                    {MONTH_LABELS.map((label, index) => (
                      <option key={label} value={index + 1}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="sd-day">
                    Ngày
                  </label>
                  <input
                    id="sd-day"
                    type="number"
                    min={1}
                    max={31}
                    className="field"
                    value={form.day === 0 ? "" : form.day}
                    onChange={(event) => {
                      const raw = event.target.value.replace(/^0+/, "");
                      if (raw === "") {
                        setForm({ ...form, day: 0 });
                        return;
                      }
                      setForm({ ...form, day: Math.min(31, Math.max(1, Number(raw) || 0)) });
                    }}
                    onBlur={() => {
                      if (form.day === 0) setForm({ ...form, day: 1 });
                    }}
                  />
                </div>
              </div>

              <div>
                <label className="field-label" htmlFor="sd-title">
                  Tên ngày <span className="text-brand">*</span>
                </label>
                <input
                  id="sd-title"
                  className="field"
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  placeholder="Ngày mình quen nhau"
                  required
                />
              </div>

              <div>
                <label className="field-label" htmlFor="sd-note">
                  Nhật ký ngắn
                </label>
                <textarea
                  id="sd-note"
                  className="field"
                  rows={3}
                  value={form.note}
                  onChange={(event) => setForm({ ...form, note: event.target.value })}
                  placeholder="Quán cà phê nhỏ ở đường Bạch Đằng, 2019."
                />
              </div>

              <div>
                <p className="field-label">Biểu tượng</p>
                <div className="flex gap-2">
                  {Object.entries(ICONS).map(([key, Icon]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setForm({ ...form, icon: key })}
                      className={cx(
                        "grid h-10 w-10 place-items-center border transition-colors",
                        form.icon === key ? "border-ink bg-ink text-white" : "border-line text-muted hover:border-ink",
                      )}
                      aria-label={"Chọn biểu tượng " + key}
                    >
                      <Icon size={16} />
                    </button>
                  ))}
                </div>
              </div>

              <UploadField
                label="Ảnh kèm nhật ký"
                accept="image/*"
                kind="image"
                folder={"projects/" + projectId + "/dates"}
                value={form.photoUrl || null}
                onChange={(url) => setForm({ ...form, photoUrl: url ?? "" })}
                preview="image"
              />

              <AudioRecorder
                label="Ghi âm cho ngày này (tối đa 30 giây)"
                value={form.audioUrl || null}
                onChange={(url) => setForm({ ...form, audioUrl: url ?? "" })}
                folder={"projects/" + projectId + "/dates"}
                maxSeconds={30}
              />

              <div>
                <label className="field-label" htmlFor="sd-unlock">
                  <Lock size={11} className="mr-1 inline" />
                  Khóa ngày xem (không bắt buộc)
                </label>
                <input
                  id="sd-unlock"
                  type="date"
                  className="field"
                  value={form.unlockAt}
                  onChange={(event) => setForm({ ...form, unlockAt: event.target.value })}
                />
                <p className="mt-2 spec text-muted">
                  Trước ngày này, người quét chỉ thấy ổ khóa kèm lời hẹn mở bí mật ngày đặc biệt.
                </p>
              </div>

              {error && <p className="spec text-brand">{error}</p>}

              <div className="flex gap-2.5">
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
                  Hủy
                </button>
                <button type="submit" className="btn btn-brand flex-1" disabled={loading}>
                  {loading ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
                  Thêm vào lịch
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {confirmDialog}
    </div>
  );
}
