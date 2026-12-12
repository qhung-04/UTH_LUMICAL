import React from "react";
import { parseArticleContent, type ArticleBlock, type RichArticleBlock, type RichInlineSpan } from "@/lib/blogContent";
import { cx } from "@/lib/utils";

const SIZE_CLASS: Record<ArticleBlock["typography"]["size"], string> = {
  small: "text-[14px]",
  body: "text-[15.5px]",
  lead: "text-[18px]",
  heading: "text-[22px] md:text-[24px]",
};

function typographyClass(block: ArticleBlock) {
  return cx(
    SIZE_CLASS[block.typography.size],
    block.typography.font === "serif" ? "font-serif" : "font-sans",
    block.typography.emphasis && "font-semibold text-ink",
  );
}

export function ArticleContent({ content, images = [] }: { content: string; images?: Array<{ url: string; alt: string }> }) {
  const parsed = parseArticleContent(content);

  if (!parsed || parsed.version === 0) {
    const blocks = parsed?.version === 0 ? parsed.blocks : [];
    return (
      <div className="mt-6 space-y-5 text-[15.5px] leading-relaxed text-body">
        {blocks.map((block, index) =>
          block.kind === "heading" ? (
            <h2 key={index} className="pt-4 text-[22px] leading-snug text-ink md:text-[24px]">
              {block.text}
            </h2>
          ) : block.kind === "list" ? (
            <ul key={index} className="list-disc space-y-2 pl-5 marker:text-brand">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{item}</li>
              ))}
            </ul>
          ) : (
            <p key={index}>{block.text}</p>
          ),
        )}
      </div>
    );
  }

  if (parsed.version === 2) {
    return <RichArticleContent blocks={parsed.article.blocks} images={images} />;
  }

  const structured = parsed.article;
  return (
    <div className="mt-6 space-y-5 leading-relaxed text-body">
      {structured.blocks.map((block, index) => {
        const classes = typographyClass(block);
        if (block.type === "heading") {
          const headingClass = cx("pt-4 leading-snug text-ink", classes);
          return block.level === 3 ? (
            <h3 key={index} className={headingClass}>
              {block.text}
            </h3>
          ) : (
            <h2 key={index} className={headingClass}>
              {block.text}
            </h2>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={index} className={cx("list-disc space-y-2 pl-5 marker:text-brand", classes)}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{item}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} className={classes}>
            {block.text}
          </p>
        );
      })}
    </div>
  );
}

const COLOR_CLASS = {
  default: "article-color-default",
  gray: "article-color-gray",
  muted: "article-color-muted",
  brand: "article-color-brand",
  blue: "article-color-blue",
  teal: "article-color-teal",
  success: "article-color-success",
  purple: "article-color-purple",
  pink: "article-color-pink",
  danger: "article-color-danger",
  orange: "article-color-orange",
  gold: "article-color-gold",
} as const;

function InlineText({ span }: { span: RichInlineSpan }) {
  let child: React.ReactNode = span.text;
  if (span.href) {
    child = (
      <a href={span.href} className="article-inline-link">
        {child}
      </a>
    );
  }
  if (span.italic) child = <em>{child}</em>;
  if (span.bold) child = <strong>{child}</strong>;
  return <span className={span.color ? COLOR_CLASS[span.color] : undefined}>{child}</span>;
}

function InlineChildren({ children }: { children: RichInlineSpan[] }) {
  return <>{children.map((span, index) => <InlineText key={index} span={span} />)}</>;
}

function richTypographyClass(block: Exclude<RichArticleBlock, { type: "image" }>) {
  const size = block.type === "heading" ? "heading" : block.typography.size;
  return cx(SIZE_CLASS[size], block.typography.font === "serif" ? "font-serif" : "font-sans");
}

function RichArticleContent({ blocks, images }: { blocks: RichArticleBlock[]; images: Array<{ url: string; alt: string }> }) {
  const imagesByUrl = new Map(images.map((image) => [image.url, image]));
  return (
    <div className="mt-6 space-y-5 leading-relaxed text-body">
      {blocks.map((block, index) => {
        if (block.type === "image") {
          const asset = imagesByUrl.get(block.imageUrl);
          if (!asset) return null;
          return <figure key={index} className="min-w-0 max-w-full overflow-hidden">
            <img src={asset.url} alt={asset.alt} loading="lazy" decoding="async" className="h-auto max-w-full rounded-md border border-line object-contain" />
            {block.caption && <figcaption className="mt-2 text-center text-sm text-muted">{block.caption}</figcaption>}
          </figure>;
        }
        const classes = richTypographyClass(block);
        if (block.type === "heading") {
          const headingClass = cx("pt-4 leading-snug text-ink", classes);
          return block.level === 3 ? (
            <h3 key={index} className={headingClass}><InlineChildren children={block.children} /></h3>
          ) : (
            <h2 key={index} className={headingClass}><InlineChildren children={block.children} /></h2>
          );
        }
        if (block.type === "list") {
          const Tag = block.style === "ordered" ? "ol" : "ul";
          return (
            <Tag key={index} className={cx(block.style === "ordered" ? "list-decimal" : "list-disc", "space-y-2 pl-5 marker:text-brand", classes)}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}><InlineChildren children={item.children} /></li>
              ))}
            </Tag>
          );
        }
        return <p key={index} className={classes}><InlineChildren children={block.children} /></p>;
      })}
    </div>
  );
}
