"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Sparkles } from "lucide-react";
import type { TarotResult } from "./ArTypes";

export function TarotDraw({ monthName }: { monthName: string }) {
  const [card, setCard] = useState<TarotResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function draw() {
    setLoading(true);
    const response = await fetch("/api/tarot");
    const result = await response.json();
    setCard(result.data);
    setLoading(false);
  }

  return (
    <div className="border border-white/12 bg-black/40 p-6">
      <div className="flex items-center gap-2">
        <Sparkles size={15} className="text-star" />
        <p className="spec text-star">Quẻ đầu tháng</p>
      </div>

      <AnimatePresence mode="wait">
        {card ? (
          <motion.div
            key={card.name}
            initial={{ opacity: 0, rotateY: 90 }}
            animate={{ opacity: 1, rotateY: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-5 flex gap-5"
          >
            <img
              src={card.imageUrl}
              alt={card.name}
              className="h-36 w-24 shrink-0 border border-star/40 object-cover"
            />
            <div className="min-w-0">
              <p className="font-bold text-2xl text-white">{card.name}</p>
              <p className="mt-1 spec text-star">{card.keyword}</p>
              <p className="mt-3 font-bold text-[15px] italic leading-relaxed text-white/80">{card.message}</p>
              <button type="button" onClick={draw} className="mt-4 spec text-white/45 hover:text-white">
                Rút lá khác
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5">
            <p className="text-sm text-white/55">
              {monthName} vừa bắt đầu. Rút một lá bài để nhận thông điệp cho tháng này.
            </p>
            <button type="button" onClick={draw} disabled={loading} className="btn btn-outline btn-sm mt-4">
              {loading ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
              Rút quẻ
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
