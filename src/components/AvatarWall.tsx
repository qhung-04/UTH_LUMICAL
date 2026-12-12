"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Mic, Video } from "lucide-react";

export type WallPerson = {
  id: string;
  name: string;
  relation?: string | null;
  avatarUrl: string;
  message: string;
  mediaType?: string;
};

export function AvatarWall({ people, dark = false }: { people: WallPerson[]; dark?: boolean }) {
  const [selected, setSelected] = useState<WallPerson | null>(people[0] ?? null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (people.length === 0) {
    return (
      <p className={dark ? "text-sm text-white/50" : "text-sm text-muted"}>
        Chưa có lời chúc nào. Hãy chia sẻ liên kết đóng góp để mọi người gửi vào.
      </p>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div>
        <div className="flex flex-wrap gap-2.5">
          {people.map((person, index) => {
            const isActive = selected?.id === person.id;
            return (
              <motion.button
                key={person.id}
                type="button"
                onClick={() => setSelected(person)}
                initial={mounted ? { opacity: 0, scale: 0.85 } : undefined}
                whileInView={mounted ? { opacity: 1, scale: 1 } : undefined}
                viewport={{ once: true }}
                transition={mounted ? { duration: 0.35, delay: Math.min(index * 0.025, 0.6) } : undefined}
                whileHover={{ y: -4 }}
                className={
                  "relative h-14 w-14 overflow-hidden rounded-full border-2 transition-colors " +
                  (isActive
                    ? "border-brand"
                    : dark
                      ? "border-white/15 hover:border-white/50"
                      : "border-line hover:border-ink")
                }
                title={person.name}
                aria-label={ "Xem lời chúc của " + person.name}
              >
                <img src={person.avatarUrl} alt={person.name} loading="lazy" decoding="async" className="h-full w-full bg-soft object-cover" />
                {person.mediaType === "AUDIO" && (
                  <span className="absolute bottom-0 right-0 grid h-4 w-4 place-items-center rounded-full bg-brand text-white">
                    <Mic size={9} />
                  </span>
                )}
                {person.mediaType === "VIDEO" && (
                  <span className="absolute bottom-0 right-0 grid h-4 w-4 place-items-center rounded-full bg-success text-white">
                    <Video size={9} />
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
        <p className={ "mt-5 spec text-[10px] " + (dark ? "text-white/40" : "text-muted")}>
          {people.length} người đã gửi lời chúc · chạm vào avatar để đọc
        </p>
      </div>

      <div className={ "border p-6 " + (dark ? "border-dark-line bg-dark-2" : "border-line bg-white")}>
        <AnimatePresence mode="wait">
          {selected && (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <div className="flex items-center gap-3">
                <img
                  src={selected.avatarUrl}
                  alt={selected.name}
                  className="h-12 w-12 rounded-full border border-line bg-soft"
                />
                <div>
                  <p className={ "font-semibold " + (dark ? "text-white" : "text-ink")}>{selected.name}</p>
                  {selected.relation && (
                    <p className={ "spec text-[10px] " + (dark ? "text-white/45" : "text-muted")}>{selected.relation}</p>
                  )}
                </div>
              </div>
              <p
                className={
                  "mt-5 font-bold text-[17px] italic leading-relaxed " + (dark ? "text-white/85" : "text-ink/85")
                }
              >
                “{selected.message}”
              </p>
              {selected.mediaType === "AUDIO" && (
                <p className={ "mt-4 flex items-center gap-2 spec text-[10px] " + (dark ? "text-star" : "text-brand")}>
                  <Mic size={12} /> Kèm lời chúc ghi âm
                </p>
              )}
              {selected.mediaType === "VIDEO" && (
                <p className={ "mt-4 flex items-center gap-2 spec text-[10px] " + (dark ? "text-star" : "text-success")}>
                  <Video size={12} /> Kèm video chúc mừng
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
