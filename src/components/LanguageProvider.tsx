"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Languages } from "lucide-react";
import { CHROME_COPY, LANGUAGE_STORAGE_KEY, type ChromeCopy, type Language } from "@/lib/i18n";
import { cx } from "@/lib/utils";
import { PageTranslator } from "@/components/PageTranslator";

type LanguageValue = {
  language: Language;
  setLanguage: (next: Language) => void;
  t: ChromeCopy;
};

const LanguageContext = createContext<LanguageValue>({
  language: "vi",
  setLanguage: () => {},
  t: CHROME_COPY.vi,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("vi");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (stored === "en" || stored === "vi") setLanguageState(stored);
    } catch {
      setLanguageState("vi");
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      return;
    }
  }, []);

  const value = useMemo(
    () => ({ language, setLanguage, t: CHROME_COPY[language] }),
    [language, setLanguage],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
      <PageTranslator />
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageSwitch({ className, tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const { language, setLanguage } = useLanguage();
  const onDark = tone === "dark";

  return (
    <div
      className={cx("flex items-center gap-1", className)}
      role="group"
      aria-label="Chọn ngôn ngữ"
      data-testid="language-switch"
    >
      <Languages size={14} className={onDark ? "text-white/60" : "text-muted"} aria-hidden />
      {(["vi", "en"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLanguage(code)}
          aria-pressed={language === code}
          className={cx(
            "grid h-6 min-w-[26px] place-items-center rounded-full px-1.5 text-[11.5px] font-bold uppercase transition-colors",
            language === code
              ? "language-choice-selected"
              : onDark
                ? "text-white/55 hover:text-white"
                : "bg-soft text-muted hover:text-ink",
          )}
        >
          {code}
        </button>
      ))}
    </div>
  );
}
