"use client";

import { useEffect } from "react";
import { EN_DICTIONARY } from "@/lib/dictionary";
import { useLanguage } from "@/components/LanguageProvider";

const ATTRS = ["placeholder", "aria-label", "title", "alt"];
const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CANVAS", "CODE", "PRE"]);
const ORIGINAL_TEXT = "lumicalVi";

const PATTERNS: [RegExp, string][] = [
  [/^(\d+) phút đọc$/, "$1 min read"],
  [/^Xem thêm (\d+) mục$/, "Show $1 more"],
  [/^Xem thêm (\d+) mẫu$/, "Show $1 more designs"],
  [/^(\d+)–(\d+) ngày$/, "$1–$2 days"],
  [/^(\d+) tờ$/, "$1 sheets"],
  [/^(\d+) bộ$/, "$1 sets"],
  [/^Thẻ (\d+) \/ (\d+)$/, "Card $1 / $2"],
  [/^Âm lịch tháng (.+) · năm (.+)$/, "Lunar month $1 · year $2"],
  [/^(\d+) người đã dùng$/, "$1 people used it"],
  [/^(\d+)\/(\d+) tháng có ảnh$/, "$1/$2 months have photos"],
  [/^(\d+)\/(\d+) tháng đã có ảnh$/, "$1/$2 months have photos"],
];

function translate(value: string) {
  const trimmed = value.trim();
  if (trimmed.length < 2) return null;

  const direct = EN_DICTIONARY[trimmed];
  if (direct) return value.replace(trimmed, direct);

  const stripped = trimmed.replace(/[.·:]+$/, "").trim();
  const loose = EN_DICTIONARY[stripped];
  if (loose) return value.replace(stripped, loose);

  for (const [pattern, replacement] of PATTERNS) {
    if (pattern.test(trimmed)) return value.replace(trimmed, trimmed.replace(pattern, replacement));
  }

  const canChi = trimmed.match(/^(Giáp|Ất|Bính|Đinh|Mậu|Kỷ|Canh|Tân|Nhâm|Quý) (Tý|Sửu|Dần|Mão|Thìn|Tỵ|Ngọ|Mùi|Thân|Dậu|Tuất|Hợi)$/);
  if (canChi) {
    const can = EN_DICTIONARY[canChi[1]];
    const chi = EN_DICTIONARY[canChi[2]];
    if (can && chi) return value.replace(trimmed, can + " " + chi.replace(" (Snake)", ""));
  }

  if (trimmed.includes("/") && /\d/.test(trimmed)) {
    const parts = trimmed.split(" · ");
    let changed = false;
    const mapped = parts.map((part) => {
      const match = part.match(/^(\d+\/\d+)\s+(.+)$/);
      if (!match) return part;
      const label = EN_DICTIONARY[match[2].trim()];
      if (!label) return part;
      changed = true;
      return match[1] + " " + label;
    });
    if (changed) return value.replace(trimmed, mapped.join(" · "));
  }

  return null;
}

function applyToNode(node: Node, toEnglish: boolean) {
  if (node.nodeType === Node.TEXT_NODE) {
    const element = node.parentElement;
    if (!element || SKIP_TAGS.has(element.tagName)) return;

    const text = node.nodeValue ?? "";
    if (toEnglish) {
      const next = translate(text);
      if (next && next !== text) {
        if (!(node as Text & { [ORIGINAL_TEXT]?: string })[ORIGINAL_TEXT]) {
          (node as Text & { [ORIGINAL_TEXT]?: string })[ORIGINAL_TEXT] = text;
        }
        node.nodeValue = next;
      }
      return;
    }

    const original = (node as Text & { [ORIGINAL_TEXT]?: string })[ORIGINAL_TEXT];
    if (original) {
      node.nodeValue = original;
      delete (node as Text & { [ORIGINAL_TEXT]?: string })[ORIGINAL_TEXT];
    }
    return;
  }

  if (node.nodeType !== Node.ELEMENT_NODE) return;
  const element = node as HTMLElement;
  if (SKIP_TAGS.has(element.tagName)) return;

  for (const attr of ATTRS) {
    const value = element.getAttribute(attr);
    const key = "data-vi-" + attr;
    if (toEnglish) {
      if (!value) continue;
      const next = translate(value);
      if (next && next !== value) {
        if (!element.hasAttribute(key)) element.setAttribute(key, value);
        element.setAttribute(attr, next);
      }
    } else if (element.hasAttribute(key)) {
      element.setAttribute(attr, element.getAttribute(key) ?? "");
      element.removeAttribute(key);
    }
  }
}

function walk(root: Node, toEnglish: boolean) {
  applyToNode(root, toEnglish);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let current = walker.nextNode();
  while (current) {
    applyToNode(current, toEnglish);
    current = walker.nextNode();
  }
}

export function PageTranslator() {
  const { language } = useLanguage();

  useEffect(() => {
    const toEnglish = language === "en";
    walk(document.body, toEnglish);

    if (!toEnglish) return;

    const observer = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => walk(node, true));
        if (record.type === "characterData" && record.target.nodeType === Node.TEXT_NODE) {
          applyToNode(record.target, true);
        }
      }
    });

    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [language]);

  return null;
}
