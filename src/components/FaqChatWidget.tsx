"use client";

import { MessageCircle, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { FAQ_EN, FAQ_VI } from "@/lib/faq";

export function FaqChatWidget() {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const items = language === "en" ? FAQ_EN : FAQ_VI;
  const copy =
    language === "en"
      ? {
          open: "Open frequently asked questions",
          title: "Quick answers",
          intro: "Choose a question to see the answer.",
          close: "Close frequently asked questions",
          back: "Choose another question",
        }
      : {
          open: "Mở trợ lý câu hỏi thường gặp",
          title: "Giải đáp nhanh",
          intro: "Chọn một câu hỏi để xem câu trả lời.",
          close: "Đóng câu hỏi thường gặp",
          back: "Chọn câu hỏi khác",
        };

  useEffect(() => {
    if (!open) return;
    closeButtonRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    setSelected(null);
  }, [language]);

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3">
      {open && (
        <section
          id="lumical-faq-chat"
          role="dialog"
          aria-modal="false"
          aria-labelledby="lumical-faq-chat-title"
          className="w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-paper shadow-card"
        >
          <div className="flex items-start justify-between gap-4 border-b border-line bg-soft px-4 py-3">
            <div>
              <h2 id="lumical-faq-chat-title" className="text-base text-ink">
                {copy.title}
              </h2>
              <p className="mt-0.5 text-xs text-muted">{copy.intro}</p>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setOpen(false)}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted hover:bg-paper hover:text-ink"
              aria-label={copy.close}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="max-h-[min(24rem,60vh)] overflow-y-auto p-3">
            {selected === null ? (
              <div className="space-y-1.5">
                {items.map((item, index) => (
                  <button
                    key={item.question}
                    type="button"
                    onClick={() => setSelected(index)}
                    className="w-full rounded-xl border border-line px-3 py-2.5 text-left text-sm font-semibold text-ink transition-colors hover:border-brand hover:bg-soft"
                  >
                    {item.question}
                  </button>
                ))}
              </div>
            ) : (
              <div>
                <p className="text-sm font-semibold text-ink">{items[selected].question}</p>
                <p className="mt-3 text-sm leading-relaxed text-body">{items[selected].answer}</p>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="mt-4 text-sm font-semibold text-brand hover:text-brand-dark"
                >
                  {copy.back}
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-3 text-sm font-semibold text-white shadow-card transition-transform hover:-translate-y-0.5"
        aria-expanded={open}
        aria-controls="lumical-faq-chat"
        aria-label={open ? copy.close : copy.open}
        data-testid="faq-chat-toggle"
      >
        {open ? <X size={17} aria-hidden="true" /> : <MessageCircle size={17} aria-hidden="true" />}
        <span className="hidden sm:inline">{language === "en" ? "FAQ" : "Hỏi nhanh"}</span>
      </button>
    </div>
  );
}
