"use client";

import { useState } from "react";
import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import { Bold, ChevronDown, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Redo2, Type, Undo2, Unlink } from "lucide-react";
import { ARTICLE_COLORS, type ArticleColor } from "@/lib/blogContent";
import type { AdminPostImage } from "@/components/admin/PostImageManager";

const LABEL: Record<ArticleColor, string> = {
  default: "Mặc định",
  gray: "Xám",
  muted: "Xám nhạt",
  brand: "Xanh LumiCal",
  blue: "Xanh dương",
  teal: "Xanh ngọc",
  success: "Xanh lá",
  purple: "Tím",
  pink: "Hồng",
  danger: "Đỏ",
  orange: "Cam",
  gold: "Vàng",
};

const SWATCH: Record<ArticleColor, string> = {
  default: "article-color-swatch-default",
  gray: "article-color-swatch-gray",
  muted: "article-color-swatch-muted",
  brand: "article-color-swatch-brand",
  blue: "article-color-swatch-blue",
  teal: "article-color-swatch-teal",
  success: "article-color-swatch-success",
  purple: "article-color-swatch-purple",
  pink: "article-color-swatch-pink",
  danger: "article-color-swatch-danger",
  orange: "article-color-swatch-orange",
  gold: "article-color-swatch-gold",
};

function ControlButton({
  label,
  active = false,
  disabled = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className={`grid h-9 min-w-9 place-items-center rounded-md border px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 ${active ? "selected-control" : "border-line bg-paper text-body hover:border-line-strong hover:text-ink"}`}
      aria-label={label}
      aria-pressed={active}
      title={label}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function RichArticleToolbar({ editor, onApplyLink, images }: { editor: Editor; onApplyLink: () => void; images: AdminPostImage[] }) {
  const selectionState = useEditorState({
    editor,
    selector: ({ editor: activeEditor }) => ({
      selectedImage: activeEditor.isActive("articleImage"),
      imageCaption: String(activeEditor.getAttributes("articleImage").caption ?? ""),
    }),
  });
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [imagePickerOpen, setImagePickerOpen] = useState(false);
  const isHeading = editor.isActive("heading");
  const activeBlock = isHeading ? "heading" : editor.isActive("orderedList") ? "orderedList" : editor.isActive("bulletList") ? "bulletList" : "paragraph";
  const articleFont = editor.getAttributes(activeBlock).articleFont === "serif" ? "serif" : "sans";
  const size = editor.getAttributes(activeBlock).articleSize;
  const currentSize = size === "small" || size === "lead" ? size : "body";
  const rawColor: unknown = editor.getAttributes("articleColor").color;
  const currentColor: ArticleColor = typeof rawColor === "string" && (ARTICLE_COLORS as readonly string[]).includes(rawColor)
    ? rawColor as ArticleColor
    : "default";
  const lists = editor.isActive("orderedList") ? "ordered" : editor.isActive("bulletList") ? "unordered" : "none";
  const placedUrls = new Set<string>();
  const collectPlaced = (node: { type?: string; attrs?: Record<string, unknown>; content?: unknown[] }) => {
    if (node.type === "articleImage" && typeof node.attrs?.imageUrl === "string") placedUrls.add(node.attrs.imageUrl);
    node.content?.forEach((child) => { if (child && typeof child === "object") collectPlaced(child as typeof node); });
  };
  collectPlaced(editor.getJSON() as typeof collectPlaced extends (node: infer T) => void ? T : never);
  const selectedImage = selectionState.selectedImage;

  function changeBlock(value: string) {
    if (value === "heading") editor.chain().focus().setHeading({ level: 2 }).run();
    else editor.chain().focus().setParagraph().run();
  }

  function updateBlockAttribute(attribute: "articleSize" | "articleFont", value: string) {
    editor.chain().focus().updateAttributes(activeBlock, { [attribute]: value }).run();
  }

  function applyColor(color: ArticleColor) {
    if (color === "default") editor.chain().focus().unsetMark("articleColor").run();
    else editor.chain().focus().setMark("articleColor", { color }).run();
    setPaletteOpen(false);
  }

  return (
    <div className="rounded-t-md border border-line bg-soft p-2" role="toolbar" aria-label="Định dạng nội dung bài viết">
      <div className="flex flex-wrap items-end gap-2 pb-2" role="group" aria-label="Kiểu đoạn và chữ">
        <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-muted">
          Kiểu đoạn
          <select className="field h-9 w-36 max-w-full py-1 text-sm" aria-label="Kiểu đoạn" value={isHeading ? "heading" : "paragraph"} onChange={(event) => changeBlock(event.target.value)}>
            <option value="paragraph">Đoạn văn</option>
            <option value="heading">Tiêu đề</option>
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-muted">
          Phông chữ
          <select className="field h-9 w-32 max-w-full py-1 text-sm" aria-label="Phông chữ" value={articleFont} onChange={(event) => updateBlockAttribute("articleFont", event.target.value)}>
            <option value="sans">Không chân</option>
            <option value="serif">Có chân</option>
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-muted">
          Cỡ chữ
          <select className="field h-9 w-32 max-w-full py-1 text-sm" aria-label="Cỡ chữ" value={currentSize} disabled={isHeading} onChange={(event) => updateBlockAttribute("articleSize", event.target.value)}>
            <option value="small">Nhỏ</option>
            <option value="body">Thân bài</option>
            <option value="lead">Dẫn nhập</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-t border-line pt-2" role="group" aria-label="Định dạng chữ">
        <ControlButton label="In đậm" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}><Bold size={16} /></ControlButton>
        <ControlButton label="In nghiêng" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}><Italic size={16} /></ControlButton>
        <ControlButton
          label={editor.isActive("link") ? "Gỡ liên kết" : "Chèn liên kết"}
          active={editor.isActive("link")}
          disabled={!editor.isActive("link") && editor.state.selection.empty}
          onClick={() => editor.isActive("link") ? editor.chain().focus().unsetLink().run() : onApplyLink()}
        >{editor.isActive("link") ? <Unlink size={16} /> : <Link2 size={16} />}</ControlButton>

        <div className="relative">
          <button
            type="button"
            className="flex h-9 min-w-14 items-center justify-center gap-1 rounded-md border border-line bg-paper px-2 text-body hover:border-line-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
            aria-label={`Màu chữ: ${LABEL[currentColor]}`}
            aria-haspopup="true"
            aria-expanded={paletteOpen}
            aria-controls="article-color-palette"
            title={`Màu chữ: ${LABEL[currentColor]}`}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setPaletteOpen((open) => !open)}
          >
            <span className="flex flex-col items-center" aria-hidden="true">
              <Type size={16} />
              <span className={`mt-0.5 h-1 w-4 border-b-2 article-color-indicator-${currentColor}`} />
            </span>
            <ChevronDown size={13} aria-hidden="true" />
          </button>
          {paletteOpen && (
            <div
              id="article-color-palette"
              className="absolute left-0 top-full z-30 mt-2 w-56 rounded-lg border border-line bg-paper p-2 shadow-card"
              role="group"
              aria-label="Bảng màu chữ"
              onKeyDown={(event) => { if (event.key === "Escape") setPaletteOpen(false); }}
            >
              <div className="grid grid-cols-4 gap-1.5">
                {ARTICLE_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-md border px-1 text-[11px] text-body hover:bg-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${currentColor === color ? "selected-control" : "border-transparent"}`}
                    aria-label={LABEL[color]}
                    aria-pressed={currentColor === color}
                    title={LABEL[color]}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => applyColor(color)}
                  >
                    <span className={`h-5 w-5 rounded-full border border-line-strong ${SWATCH[color]}`} aria-hidden="true" />
                    <span>{LABEL[color]}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <ControlButton label="Chèn ảnh" disabled={images.length === 0 || images.every((image) => placedUrls.has(image.url))} onClick={() => setImagePickerOpen((open) => !open)}>
            <ImagePlus size={16} />
          </ControlButton>
          {imagePickerOpen && (
            <div className="absolute left-0 top-full z-30 mt-2 max-h-72 w-72 overflow-auto rounded-lg border border-line bg-paper p-2 shadow-card" role="listbox" aria-label="Chọn ảnh phụ để chèn">
              {images.map((image) => {
                const placed = placedUrls.has(image.url);
                return <button key={image.url} type="button" role="option" aria-selected={placed} disabled={placed} className="flex w-full items-center gap-2 rounded p-2 text-left text-sm hover:bg-soft disabled:opacity-50" onMouseDown={(event) => event.preventDefault()} onClick={() => {
                  editor.chain().focus().insertContent({ type: "articleImage", attrs: { imageUrl: image.url, alt: image.alt, caption: "" } }).run();
                  setImagePickerOpen(false);
                }}>
                  <img src={image.url} alt="" className="h-12 w-12 rounded object-cover" />
                  <span className="min-w-0 flex-1 truncate">{image.alt || "Ảnh phụ chưa có mô tả"}</span>
                  {placed && <span className="text-xs text-muted">Đã chèn</span>}
                </button>;
              })}
              {images.length === 0 && <p className="p-2 text-sm text-muted">Hãy thêm ảnh phụ trong danh sách ảnh của bài trước.</p>}
            </div>
          )}
        </div>
        {selectedImage && <>
          <label className="sr-only" htmlFor="article-image-caption">Chú thích ảnh đang chọn</label>
          <input id="article-image-caption" className="field h-9 w-48 py-1 text-sm" maxLength={300} placeholder="Chú thích ảnh (không bắt buộc)" value={selectionState.imageCaption} onMouseDown={(event) => event.stopPropagation()} onChange={(event) => editor.commands.updateAttributes("articleImage", { caption: event.target.value })} />
          <ControlButton label="Gỡ ảnh khỏi bài" onClick={() => editor.chain().focus().deleteSelection().run()}><Unlink size={16} /></ControlButton>
        </>}

        <ControlButton label="Danh sách gạch đầu dòng" active={lists === "unordered"} onClick={() => editor.chain().focus().toggleBulletList().run()}><List size={16} /></ControlButton>
        <ControlButton label="Danh sách đánh số" active={lists === "ordered"} onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered size={16} /></ControlButton>
        <ControlButton label="Tiêu đề H2" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 size={16} /></ControlButton>
        <ControlButton label="Tiêu đề H3" active={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}><Heading3 size={16} /></ControlButton>
        <span className="mx-0.5 h-6 border-l border-line-strong" aria-hidden="true" />
        <ControlButton label="Hoàn tác" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}><Undo2 size={16} /></ControlButton>
        <ControlButton label="Làm lại" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}><Redo2 size={16} /></ControlButton>
      </div>
    </div>
  );
}
