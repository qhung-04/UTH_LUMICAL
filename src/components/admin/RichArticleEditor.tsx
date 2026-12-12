"use client";

import { useState } from "react";
import { Extension, Mark, Node, mergeAttributes } from "@tiptap/core";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  ARTICLE_COLORS,
  isSafeArticleHref,
  parseArticleContent,
  structuredToRichArticle,
  legacyToRichArticle,
  type ArticleColor,
  type RichArticle,
} from "@/lib/blogContent";
import { richArticleFromTiptap, tiptapDocumentFromRichArticle } from "@/lib/articleEditorAdapter";
import { RichArticleToolbar } from "@/components/admin/RichArticleToolbar";
import type { AdminPostImage } from "@/components/admin/PostImageManager";

const BLOCK_TYPES = ["paragraph", "heading", "bulletList", "orderedList"];

const ArticleColorMark = Mark.create({
  name: "articleColor",
  addAttributes() {
    return {
      color: {
        default: null,
        parseHTML: (element) => {
          const value = element.getAttribute("data-article-color");
          return value && (ARTICLE_COLORS as readonly string[]).includes(value) ? value : null;
        },
        renderHTML: ({ color }) => color && (ARTICLE_COLORS as readonly string[]).includes(color)
          ? { "data-article-color": color }
          : {},
      },
    };
  },
  parseHTML() {
    return [{ tag: "span[data-article-color]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["span", mergeAttributes(HTMLAttributes), 0];
  },
});

const ArticleBlockFormatting = Extension.create({
  name: "articleBlockFormatting",
  addGlobalAttributes() {
    return [{
      types: BLOCK_TYPES,
      attributes: {
        articleSize: {
          default: "body",
          parseHTML: (element) => {
            const value = element.getAttribute("data-article-size");
            return ["small", "body", "lead", "heading"].includes(value ?? "") ? value : "body";
          },
          renderHTML: ({ articleSize }) => ["small", "body", "lead", "heading"].includes(articleSize)
            ? { "data-article-size": articleSize }
            : {},
        },
        articleFont: {
          default: "sans",
          parseHTML: (element) => element.getAttribute("data-article-font") === "serif" ? "serif" : "sans",
          renderHTML: ({ articleFont }) => articleFont === "serif" ? { "data-article-font": "serif" } : {},
        },
      },
    }];
  },
});

const ArticleImage = Node.create({
  name: "articleImage",
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,
  addAttributes() {
    return {
      imageUrl: { default: null, parseHTML: (element) => element.getAttribute("data-image-url"), renderHTML: (attrs) => ({ "data-image-url": attrs.imageUrl }) },
      alt: { default: "", parseHTML: (element) => element.querySelector("img")?.getAttribute("alt") ?? "" },
      caption: { default: "", parseHTML: (element) => element.querySelector("figcaption")?.textContent ?? "" },
    };
  },
  parseHTML() { return [{ tag: "figure[data-article-image]" }]; },
  renderHTML({ HTMLAttributes }) {
    const { imageUrl, alt, caption, ...attributes } = HTMLAttributes;
    return ["figure", mergeAttributes(attributes, { "data-article-image": "true", class: "my-4 rounded-md border border-line p-2" }),
      ["img", { src: imageUrl, alt: alt ?? "", class: "max-h-80 w-auto max-w-full rounded object-contain" }],
      ...(caption ? [["figcaption", { class: "mt-2 text-center text-sm text-muted" }, caption]] : [])];
  },
});

function initialRichArticle(value: string, images: AdminPostImage[], coverUrl: string | null): RichArticle | null {
  const parsed = parseArticleContent(value);
  if (!parsed) return value.trim() ? null : { version: 2, blocks: [] };
  if (parsed.version === 2) return parsed.article;
  const article = parsed.version === 1 ? structuredToRichArticle(parsed.article) : legacyToRichArticle(value);
  return { ...article, blocks: [...article.blocks, ...images.filter((image) => image.url !== coverUrl).map((image) => ({ type: "image" as const, imageUrl: image.url }))] };
}

export function RichArticleEditor({ value, onChange, images, coverUrl }: { value: string; onChange: (value: string) => void; images: AdminPostImage[]; coverUrl: string | null }) {
  const [article] = useState(() => initialRichArticle(value, images, coverUrl));
  const [linkError, setLinkError] = useState("");
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        blockquote: false,
        code: false,
        codeBlock: false,
        hardBreak: false,
        heading: { levels: [2, 3] },
        horizontalRule: false,
        link: {
          autolink: false,
          linkOnPaste: false,
          openOnClick: false,
          isAllowedUri: (url) => isSafeArticleHref(url),
          shouldAutoLink: () => false,
          HTMLAttributes: { target: null, rel: null, class: "article-inline-link" },
        },
        strike: false,
        underline: false,
      }),
      ArticleColorMark,
      ArticleBlockFormatting,
      ArticleImage,
    ],
    content: article ? tiptapDocumentFromRichArticle(article, images) : { type: "doc", content: [{ type: "paragraph" }] },
    editorProps: {
      attributes: {
        class: "rich-article-editor min-h-[280px] rounded-md border border-line bg-white px-4 py-3 text-[15.5px] leading-relaxed text-body outline-none",
        "aria-label": "Nội dung bài viết",
      },
      transformPastedHTML: (html) => html,
    },
    onUpdate: ({ editor: nextEditor }) => {
      const normalized = richArticleFromTiptap(nextEditor.getJSON());
      onChange(JSON.stringify(normalized));
    },
  });

  if (!article) {
    return (
      <div className="border border-brand/35 bg-brand/5 p-4 text-sm text-brand" role="alert">
        Nội dung JSON hiện tại không đúng phiên bản hoặc cấu trúc được hỗ trợ. Nội dung được giữ nguyên; vui lòng không lưu cho đến khi đã khôi phục bản hợp lệ.
      </div>
    );
  }
  if (!editor) return <div className="min-h-[340px] rounded-md border border-line bg-white" aria-label="Đang tải trình soạn thảo" />;
  const activeEditor = editor;

  function applyLink() {
    setLinkError("");
    if (activeEditor.state.selection.empty) {
      setLinkError("Hãy chọn đoạn chữ cần gắn liên kết trước.");
      return;
    }
    const href = window.prompt("Nhập URL https://, http://, đường dẫn nội bộ /... hoặc #mục:");
    if (href === null) return;
    const normalized = href.trim();
    if (!isSafeArticleHref(normalized)) {
      setLinkError("Liên kết chỉ được dùng http(s), đường dẫn nội bộ bắt đầu bằng một dấu / hoặc #fragment.");
      return;
    }
    activeEditor.chain().focus().setLink({ href: normalized }).run();
  }

  return (
    <div>
      <RichArticleToolbar editor={activeEditor} onApplyLink={applyLink} images={images} />
      <EditorContent editor={editor} />
      {linkError && <p className="mt-2 text-sm text-danger" role="alert">{linkError}</p>}
      <p className="mt-2 spec text-muted">Có thể dùng Enter để tạo mục danh sách mới; nhấn Enter lần nữa ở mục trống để kết thúc danh sách. Chỉ màu chữ theo bảng chọn và liên kết web/nội bộ được lưu.</p>
    </div>
  );
}
