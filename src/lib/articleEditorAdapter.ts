import {
  ARTICLE_COLORS,
  isSafeArticleHref,
  type ArticleColor,
  type RichArticle,
  type RichArticleBlock,
  type RichInlineSpan,
} from "@/lib/blogContent";
import type { JSONContent } from "@tiptap/core";

type JsonObject = Record<string, unknown>;

const objectValue = (value: unknown): JsonObject =>
  value !== null && typeof value === "object" && !Array.isArray(value) ? value as JsonObject : {};

const arrayValue = (value: unknown): unknown[] => Array.isArray(value) ? value : [];

function colorValue(value: unknown): ArticleColor | undefined {
  return typeof value === "string" && (ARTICLE_COLORS as readonly string[]).includes(value)
    ? value as ArticleColor
    : undefined;
}

function inlineFromTiptap(nodes: unknown[]): RichInlineSpan[] {
  const spans: RichInlineSpan[] = [];
  for (const rawNode of nodes) {
    const node = objectValue(rawNode);
    if (node.type !== "text" || typeof node.text !== "string") continue;
    const span: RichInlineSpan = { text: node.text };
    for (const rawMark of arrayValue(node.marks)) {
      const mark = objectValue(rawMark);
      const attrs = objectValue(mark.attrs);
      if (mark.type === "bold") span.bold = true;
      if (mark.type === "italic") span.italic = true;
      if (mark.type === "articleColor") {
        const color = colorValue(attrs.color);
        if (color && color !== "default") span.color = color;
      }
      if (mark.type === "link" && typeof attrs.href === "string" && isSafeArticleHref(attrs.href)) {
        span.href = attrs.href;
      }
    }
    const previous = spans[spans.length - 1];
    if (previous && JSON.stringify({ ...previous, text: "" }) === JSON.stringify({ ...span, text: "" })) {
      previous.text += span.text;
    } else {
      spans.push(span);
    }
  }
  return spans.length ? spans : [{ text: "" }];
}

function attrsFor(node: JsonObject) {
  return objectValue(node.attrs);
}

function validSize(value: unknown): "small" | "body" | "lead" {
  return value === "small" || value === "lead" ? value : "body";
}

function validFont(value: unknown): "sans" | "serif" {
  return value === "serif" ? "serif" : "sans";
}

function listItemChildren(itemNode: JsonObject): RichInlineSpan[] {
  const paragraphs = arrayValue(itemNode.content).map(objectValue).filter((child) => child.type === "paragraph");
  return inlineFromTiptap(paragraphs.flatMap((paragraph) => arrayValue(paragraph.content)));
}

/** Convert the Tiptap editor tree into the restricted persisted LumiCal v2 format. */
export function richArticleFromTiptap(value: unknown): RichArticle {
  const root = objectValue(value);
  const blocks: RichArticleBlock[] = [];
  for (const rawNode of arrayValue(root.content)) {
    const node = objectValue(rawNode);
    const attrs = attrsFor(node);
    if (node.type === "articleImage" && typeof attrs.imageUrl === "string" && attrs.imageUrl.length > 0) {
      blocks.push({ type: "image", imageUrl: attrs.imageUrl, ...(typeof attrs.caption === "string" && attrs.caption ? { caption: attrs.caption } : {}) });
    } else if (node.type === "paragraph") {
      blocks.push({
        type: "paragraph",
        children: inlineFromTiptap(arrayValue(node.content)),
        typography: { size: validSize(attrs.articleSize), font: validFont(attrs.articleFont) },
      });
    } else if (node.type === "heading") {
      blocks.push({
        type: "heading",
        level: attrs.level === 3 ? 3 : 2,
        children: inlineFromTiptap(arrayValue(node.content)),
        typography: { size: "heading", font: validFont(attrs.articleFont) },
      });
    } else if (node.type === "bulletList" || node.type === "orderedList") {
      const items = arrayValue(node.content)
        .map(objectValue)
        .filter((item) => item.type === "listItem")
        .map((item) => ({ children: listItemChildren(item) }))
        .filter((item) => item.children.map((span) => span.text).join("").trim().length > 0);
      if (items.length) {
        blocks.push({
          type: "list",
          style: node.type === "orderedList" ? "ordered" : "unordered",
          items,
          typography: { size: validSize(attrs.articleSize), font: validFont(attrs.articleFont) },
        });
      }
    }
  }
  return { version: 2, blocks };
}

function textNodes(spans: RichInlineSpan[]) {
  return spans.filter((span) => span.text.length > 0).map((span) => {
    const marks: NonNullable<JSONContent["marks"]> = [];
    if (span.bold) marks.push({ type: "bold" });
    if (span.italic) marks.push({ type: "italic" });
    if (span.color) marks.push({ type: "articleColor", attrs: { color: span.color } });
    if (span.href) marks.push({ type: "link", attrs: { href: span.href } });
    return { type: "text", text: span.text, ...(marks.length ? { marks } : {}) };
  });
}

/** Build an editor-only Tiptap tree from LumiCal's persisted format. */
export function tiptapDocumentFromRichArticle(article: RichArticle, images: Array<{ url: string; alt: string }> = []): JSONContent {
  const altByUrl = new Map(images.map((image) => [image.url, image.alt]));
  const content = article.blocks.map((block) => {
      if (block.type === "image") {
        return { type: "articleImage", attrs: { imageUrl: block.imageUrl, alt: altByUrl.get(block.imageUrl) ?? "", caption: block.caption ?? "" } };
      }
      if (block.type === "heading") {
        return {
          type: "heading",
          attrs: { level: block.level, articleSize: "heading", articleFont: block.typography.font },
          content: textNodes(block.children),
        };
      }
      if (block.type === "list") {
        return {
          type: block.style === "ordered" ? "orderedList" : "bulletList",
          attrs: { articleSize: block.typography.size, articleFont: block.typography.font },
          content: block.items.map((item) => ({
            type: "listItem",
            content: [{ type: "paragraph", attrs: { articleSize: block.typography.size, articleFont: block.typography.font }, content: textNodes(item.children) }],
          })),
        };
      }
      return {
        type: "paragraph",
        attrs: { articleSize: block.typography.size, articleFont: block.typography.font },
        content: textNodes(block.children),
      };
    });
  return {
    type: "doc",
    content: content.length ? content : [{ type: "paragraph" }],
  };
}
