"use client";

import dynamic from "next/dynamic";
import type { AdminPostImage } from "@/components/admin/PostImageManager";

const RichArticleEditor = dynamic(
  () => import("@/components/admin/RichArticleEditor").then((module) => module.RichArticleEditor),
  {
    ssr: false,
    loading: () => <div className="min-h-[340px] animate-pulse rounded-md border border-line bg-soft" aria-label="Đang tải trình soạn thảo" />,
  },
);

export function PostContentEditor({ value, onChange, images, coverUrl }: { value: string; onChange: (value: string) => void; images: AdminPostImage[]; coverUrl: string | null }) {
  return <RichArticleEditor value={value} onChange={onChange} images={images} coverUrl={coverUrl} />;
}
