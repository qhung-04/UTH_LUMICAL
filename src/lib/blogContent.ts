import { z } from "zod";

export const ARTICLE_CONTENT_MAX_LENGTH = 200_000;
export const ARTICLE_TEXT_MAX_LENGTH = 50_000;
export const ARTICLE_COLORS = [
  "default", "gray", "muted", "brand", "blue", "teal", "success", "purple", "pink", "danger", "orange", "gold",
] as const;
export type ArticleColor = (typeof ARTICLE_COLORS)[number];

const typographySchema = z
  .object({
    size: z.enum(["small", "body", "lead", "heading"]).default("body"),
    font: z.enum(["sans", "serif"]).default("sans"),
    emphasis: z.boolean().default(false),
  })
  .strict();

const paragraphSchema = z
  .object({
    type: z.literal("paragraph"),
    text: z.string().trim().min(1).max(10_000),
    typography: typographySchema.default({ size: "body", font: "sans", emphasis: false }),
  })
  .strict();

const headingSchema = z
  .object({
    type: z.literal("heading"),
    text: z.string().trim().min(1).max(300),
    level: z.union([z.literal(2), z.literal(3)]).default(2),
    typography: typographySchema.default({ size: "heading", font: "sans", emphasis: false }),
  })
  .strict();

const listSchema = z
  .object({
    type: z.literal("list"),
    items: z.array(z.string().trim().min(1).max(1_000)).min(1).max(50),
    typography: typographySchema.default({ size: "body", font: "sans", emphasis: false }),
  })
  .strict();

export const articleBlockSchema = z.discriminatedUnion("type", [paragraphSchema, headingSchema, listSchema]);

export const structuredArticleSchema = z
  .object({
    version: z.literal(1),
    blocks: z.array(articleBlockSchema).min(1).max(100),
  })
  .strict()
  .superRefine((article, context) => {
    const textLength = article.blocks.reduce((total, block) => {
      if (block.type === "list") return total + block.items.join(" ").length;
      return total + block.text.length;
    }, 0);
    if (textLength < 50) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: "Nội dung cần ít nhất 50 ký tự" });
    }
  });

const safeArticleHref = (value: string) => {
  if (value.length > 2_048 || /[\\\u0000-\u001f\u007f]/.test(value)) return false;
  if (value.startsWith("#")) return value.length > 1;
  if (value.startsWith("/")) return !value.startsWith("//");
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
};

export function isSafeArticleHref(value: string) {
  return safeArticleHref(value);
}

const inlineSpanSchema = z
  .object({
    text: z.string().max(4_000),
    bold: z.literal(true).optional(),
    italic: z.literal(true).optional(),
    color: z.enum(ARTICLE_COLORS).optional(),
    href: z.string().trim().min(1).max(2_048).refine(safeArticleHref, "Liên kết không an toàn hoặc không hợp lệ").optional(),
  })
  .strict();

const blockTypographySchema = z.object({
  size: z.enum(["small", "body", "lead"]),
  font: z.enum(["sans", "serif"]),
}).strict();

const headingTypographySchema = z.object({ size: z.literal("heading"), font: z.enum(["sans", "serif"]) }).strict();

const richParagraphSchema = z.object({
  type: z.literal("paragraph"),
  children: z.array(inlineSpanSchema).min(1).max(100),
  typography: blockTypographySchema,
}).strict();

const richHeadingSchema = z.object({
  type: z.literal("heading"),
  level: z.union([z.literal(2), z.literal(3)]),
  children: z.array(inlineSpanSchema).min(1).max(100),
  typography: headingTypographySchema,
}).strict();

const richListSchema = z.object({
  type: z.literal("list"),
  style: z.enum(["ordered", "unordered"]),
  items: z.array(z.object({ children: z.array(inlineSpanSchema).min(1).max(100) }).strict().superRefine((item, context) => {
    const length = blockTextForSpans(item.children).trim().length;
    if (length === 0) context.addIssue({ code: z.ZodIssueCode.custom, message: "Mục danh sách không được để trống" });
    if (length > 1_000) context.addIssue({ code: z.ZodIssueCode.custom, message: "Mỗi mục danh sách tối đa 1.000 ký tự" });
  })).min(1).max(50),
  typography: blockTypographySchema,
}).strict();

const richImageSchema = z.object({
  type: z.literal("image"),
  imageUrl: z.string().trim().url().max(2_048).refine((value) => /^https?:\/\//i.test(value), "Äá»‹a chá»‰ áº£nh khÃ´ng há»£p lá»‡"),
  caption: z.string().trim().max(300).optional(),
}).strict();

export const richArticleBlockSchema = z.discriminatedUnion("type", [richParagraphSchema, richHeadingSchema, richListSchema, richImageSchema]);

export const richArticleSchema = z
  .object({ version: z.literal(2), blocks: z.array(richArticleBlockSchema).min(1).max(100) })
  .strict()
  .superRefine((article, context) => {
    const textLength = article.blocks.reduce((total, block) => {
      const blockText = block.type === "image" ? "" : block.type === "list"
        ? block.items.map((item) => item.children.map((span) => span.text).join("")).join(" ")
        : block.children.map((span) => span.text).join("");
      return total + blockText.length;
    }, 0);
    if (textLength < 50) context.addIssue({ code: z.ZodIssueCode.custom, message: "Nội dung cần ít nhất 50 ký tự" });
    if (textLength > ARTICLE_TEXT_MAX_LENGTH) context.addIssue({ code: z.ZodIssueCode.custom, message: "Nội dung bài viết quá dài" });
  });

function blockTextForSpans(spans: Array<{ text: string }>) {
  return spans.map((span) => span.text).join("");
}

export type ArticleBlock = z.infer<typeof articleBlockSchema>;
export type StructuredArticle = z.infer<typeof structuredArticleSchema>;
export type RichArticle = z.infer<typeof richArticleSchema>;
export type RichArticleBlock = z.infer<typeof richArticleBlockSchema>;
export type RichInlineSpan = z.infer<typeof inlineSpanSchema>;

/** Get V2 image placements in their content order. Asset ownership is validated by the API. */
export function richArticleImageUrls(content: string): string[] {
  const parsed = parseRichArticle(content);
  return parsed?.blocks.flatMap((block) => block.type === "image" ? [block.imageUrl] : []) ?? [];
}

export function removeRichArticleImagePlacement(content: string, imageUrl: string): string {
  const parsed = parseRichArticle(content);
  if (!parsed) return content;
  return JSON.stringify({ ...parsed, blocks: parsed.blocks.filter((block) => block.type !== "image" || block.imageUrl !== imageUrl) });
}

export function validateRichArticleImageAssets(
  content: string,
  assets: Array<{ url: string }>,
  coverUrl?: string | null,
): { ok: true } | { ok: false; message: string } {
  const parsed = parseArticleContent(content);
  if (!parsed || parsed.version !== 2) return { ok: true };
  const assetUrls = new Set(assets.map((asset) => asset.url));
  const used = new Set<string>();
  for (const block of parsed.article.blocks) {
    if (block.type !== "image") continue;
    if (block.imageUrl === coverUrl || !assetUrls.has(block.imageUrl)) {
      return { ok: false, message: "áº¢nh trong ná»™i dung pháº£i lÃ  áº£nh phá»¥ cá»§a bÃ i viáº¿t nÃ y." };
    }
    if (used.has(block.imageUrl)) return { ok: false, message: "Má»—i áº£nh phá»¥ chá»‰ Ä‘Æ°á»£c chÃ¨n má»™t láº§n trong bÃ i." };
    used.add(block.imageUrl);
  }
  return { ok: true };
}

export type LegacyArticleBlock =
  | { kind: "heading"; text: string; items: string[] }
  | { kind: "list"; text: string; items: string[] }
  | { kind: "paragraph"; text: string; items: string[] };

export function parseLegacyArticle(content: string): LegacyArticleBlock[] {
  return content
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      if (block.startsWith("## ")) {
        return { kind: "heading" as const, text: block.slice(3).trim(), items: [] as string[] };
      }
      const lines = block
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
      if (lines.every((line) => line.startsWith("- "))) {
        return { kind: "list" as const, text: "", items: lines.map((line) => line.slice(2).trim()) };
      }
      return { kind: "paragraph" as const, text: lines.join(" "), items: [] as string[] };
    });
}

export function parseStructuredArticle(content: string): StructuredArticle | null {
  const trimmed = content.trim();
  if (!trimmed.startsWith("{")) return null;
  try {
    const parsed: unknown = JSON.parse(trimmed);
    const result = structuredArticleSchema.safeParse(parsed);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export function parseRichArticle(content: string): RichArticle | null {
  if (content.length > ARTICLE_CONTENT_MAX_LENGTH) return null;
  const trimmed = content.trim();
  if (!trimmed.startsWith("{")) return null;
  try {
    const parsed: unknown = JSON.parse(trimmed);
    const result = richArticleSchema.safeParse(parsed);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export type ParsedArticleContent =
  | { version: 1; article: StructuredArticle }
  | { version: 2; article: RichArticle }
  | { version: 0; blocks: LegacyArticleBlock[] };

/** Explicitly dispatch supported persisted formats; JSON-shaped data never falls through to legacy text. */
export function parseArticleContent(content: string): ParsedArticleContent | null {
  if (content.length > ARTICLE_CONTENT_MAX_LENGTH) return null;
  const trimmed = content.trim();
  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) {
    return { version: 0, blocks: parseLegacyArticle(content) };
  }
  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const version = (parsed as { version?: unknown }).version;
    if (version === 1) {
      const result = structuredArticleSchema.safeParse(parsed);
      return result.success ? { version: 1, article: result.data } : null;
    }
    if (version === 2) {
      const result = richArticleSchema.safeParse(parsed);
      return result.success ? { version: 2, article: result.data } : null;
    }
    return null;
  } catch {
    return null;
  }
}

export function looksLikeStructuredArticle(content: string) {
  const trimmed = content.trim();
  if (!trimmed.startsWith("{")) return false;
  try {
    const parsed = JSON.parse(trimmed) as { version?: unknown };
    return parsed !== null && typeof parsed === "object" && parsed.version === 1;
  } catch {
    return false;
  }
}

export function isValidArticleContent(content: string) {
  const trimmed = content.trim();
  if (trimmed.length < 50) return false;
  if (content.length > ARTICLE_CONTENT_MAX_LENGTH) return false;
  const parsed = parseArticleContent(content);
  if (!parsed) return false;
  if (parsed.version === 0) return true;
  return parsed.version === 1 ? parsed.article.blocks.length > 0 : true;
}

export function serializeStructuredArticle(blocks: ArticleBlock[]) {
  return JSON.stringify(structuredArticleSchema.parse({ version: 1, blocks }));
}

export function legacyToStructuredArticle(content: string): ArticleBlock[] {
  return parseLegacyArticle(content).map((block) => {
    const typography = { size: "body" as const, font: "sans" as const, emphasis: false };
    if (block.kind === "heading") {
      return { type: "heading", text: block.text, level: 2, typography: { ...typography, size: "heading" } };
    }
    if (block.kind === "list") return { type: "list", items: block.items, typography };
    return { type: "paragraph", text: block.text, typography };
  });
}

export function structuredToRichArticle(article: StructuredArticle): RichArticle {
  return {
    version: 2,
    blocks: article.blocks.map((block): RichArticleBlock => {
      if (block.type === "heading") {
        return {
          type: "heading" as const,
          level: block.level,
          children: [{ text: block.text, ...(block.typography.emphasis ? { bold: true as const } : {}) }],
          typography: { size: "heading" as const, font: block.typography.font },
        };
      }
      if (block.type === "list") {
        return {
          type: "list" as const,
          style: "unordered" as const,
          items: block.items.map((text) => ({ children: [{ text, ...(block.typography.emphasis ? { bold: true as const } : {}) }] })),
          typography: {
            size: block.typography.size === "heading" ? "body" : block.typography.size,
            font: block.typography.font,
          },
        };
      }
      return {
        type: "paragraph" as const,
        children: [{ text: block.text, ...(block.typography.emphasis ? { bold: true as const } : {}) }],
        typography: {
          size: block.typography.size === "heading" ? "body" : block.typography.size,
          font: block.typography.font,
        },
      };
    }),
  };
}

export function legacyToRichArticle(content: string): RichArticle {
  const blocks = legacyToStructuredArticle(content);
  const article = structuredArticleSchema.safeParse({ version: 1, blocks });
  if (article.success) return structuredToRichArticle(article.data);
  // The editor also opens new/short drafts that are not yet valid save payloads.
  return {
    version: 2,
    blocks: parseLegacyArticle(content).map((block) => {
      if (block.kind === "heading") return { type: "heading" as const, level: 2 as const, children: [{ text: block.text }], typography: { size: "heading" as const, font: "sans" as const } };
      if (block.kind === "list") return { type: "list" as const, style: "unordered" as const, items: block.items.map((text) => ({ children: [{ text }] })), typography: { size: "body" as const, font: "sans" as const } };
      return { type: "paragraph" as const, children: [{ text: block.text }], typography: { size: "body" as const, font: "sans" as const } };
    }),
  };
}
