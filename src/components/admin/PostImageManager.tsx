"use client";

import { ArrowDown, ArrowUp, Crown, Trash2 } from "lucide-react";
import { UploadField } from "@/components/UploadField";

export type AdminPostImage = {
  id?: string;
  url: string;
  alt: string;
  sortOrder: number;
};

function ordered(images: AdminPostImage[]) {
  return images.map((image, sortOrder) => ({ ...image, sortOrder }));
}

export function PostImageManager({
  title,
  coverUrl,
  images,
  inlineImageUrls,
  onRemoveInlinePlacement,
  onChange,
}: {
  title: string;
  coverUrl: string | null;
  images: AdminPostImage[];
  inlineImageUrls: string[];
  onRemoveInlinePlacement: (url: string) => void;
  onChange: (value: { coverUrl: string | null; images: AdminPostImage[] }) => void;
}) {
  function add(url: string | null) {
    if (!url || url === coverUrl || images.some((image) => image.url === url) || images.length >= 12) return;
    if (!coverUrl) {
      onChange({ coverUrl: url, images: ordered(images) });
      return;
    }
    onChange({ coverUrl, images: ordered([...images, { url, alt: "", sortOrder: images.length }]) });
  }

  function setMain(index: number) {
    const selected = images[index];
    if (inlineImageUrls.includes(selected.url)) {
      if (!window.confirm("This image is currently used inside the article. Remove its inline placement before setting it as the cover.")) return;
      onRemoveInlinePlacement(selected.url);
    }
    const remaining = images.filter((_, currentIndex) => currentIndex !== index);
    if (coverUrl && coverUrl !== selected.url && !remaining.some((image) => image.url === coverUrl)) {
      remaining.unshift({ url: coverUrl, alt: title, sortOrder: 0 });
    }
    onChange({ coverUrl: selected.url, images: ordered(remaining) });
  }

  function move(index: number, offset: -1 | 1) {
    const target = index + offset;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    onChange({ coverUrl, images: ordered(next) });
  }

  return (
    <div className="rounded-md border border-line p-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="field-label mb-0">Ảnh phụ trong bài</p>
          <p className="mt-1 spec text-muted">
            {images.length}/12 ảnh phụ · tải từng ảnh để giới hạn tài nguyên. Ảnh đầu tiên sẽ thành ảnh chính nếu bài chưa có ảnh bìa.
          </p>
        </div>
      </div>

      {images.length > 0 && (
        <div className="mt-3 space-y-3">
          {images.map((image, index) => (
            <div key={image.id ?? image.url} className="grid gap-2 rounded-md border border-line bg-soft/40 p-2 sm:grid-cols-[88px_1fr]">
              <img src={image.url} alt={image.alt} className="aspect-square w-full rounded border border-line object-cover" />
              <div>
                <input
                  className="field"
                  value={image.alt}
                  maxLength={180}
                  aria-label={`Mô tả ảnh phụ ${index + 1}`}
                  placeholder="Mô tả ảnh cho người đọc và trợ năng"
                  onChange={(event) =>
                    onChange({
                      coverUrl,
                      images: ordered(
                        images.map((current, currentIndex) =>
                          currentIndex === index ? { ...current, alt: event.target.value } : current,
                        ),
                      ),
                    })
                  }
                />
                <div className="mt-2 flex flex-wrap gap-1">
                  {inlineImageUrls.includes(image.url) && <span className="badge badge-brand">Äang chÃ¨n trong bÃ i</span>}
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setMain(index)}>
                    <Crown size={13} />
                    Đặt làm ảnh chính
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => move(index, -1)} aria-label="Đưa ảnh lên">
                    <ArrowUp size={13} />
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => move(index, 1)} aria-label="Đưa ảnh xuống">
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm text-brand"
                    disabled={inlineImageUrls.includes(image.url)}
                    title={inlineImageUrls.includes(image.url) ? "Gá»¡ áº£nh khá»i ná»™i dung trÆ°á»›c khi xÃ³a tÃ i sáº£n" : "XÃ³a áº£nh phá»¥"}
                    onClick={() => onChange({ coverUrl, images: ordered(images.filter((_, currentIndex) => currentIndex !== index)) })}
                  >
                    <Trash2 size={13} />
                    Gỡ
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {images.length < 12 && (
        <div className="mt-3">
          <UploadField
            label="Thêm ảnh phụ"
            hint="JPG, PNG hoặc WebP · tối đa 8 MB mỗi ảnh"
            accept="image/jpeg,image/png,image/webp"
            folder="blog"
            kind="image"
            endpoint="/api/admin/blog-images"
            value={null}
            onChange={add}
            preview="none"
          />
        </div>
      )}
    </div>
  );
}
