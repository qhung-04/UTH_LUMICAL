"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, FilePlus2, Loader2, Pencil, Trash2, X } from "lucide-react";
import { UploadField } from "@/components/UploadField";
import { PostContentEditor } from "@/components/admin/PostContentEditor";
import { PostImageManager, type AdminPostImage } from "@/components/admin/PostImageManager";
import { formatDate } from "@/lib/utils";
import { removeRichArticleImagePlacement, richArticleImageUrls } from "@/lib/blogContent";

export type AdminPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  coverUrl: string | null;
  content: string;
  readMinutes: number;
  seoTitle: string | null;
  seoDescription: string | null;
  isPublished: boolean;
  publishedAt: string | null;
  updatedAt: string;
  images: AdminPostImage[];
};

const CATEGORIES = ["Mẹo tặng quà", "Hướng dẫn AR", "Câu chuyện khách hàng", "Xu hướng lịch", "Tin LumiCal"];

type FormState = {
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  coverUrl: string | null;
  content: string;
  readMinutes: number;
  seoTitle: string;
  seoDescription: string;
  isPublished: boolean;
  images: AdminPostImage[];
};

const EMPTY: FormState = {
  title: "",
  slug: "",
  excerpt: "",
  category: CATEGORIES[0],
  coverUrl: null,
  content: "",
  readMinutes: 5,
  seoTitle: "",
  seoDescription: "",
  isPublished: false,
  images: [],
};

export function PostManager({ posts }: { posts: AdminPost[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inlineImageUrls = richArticleImageUrls(form.content);

  function promoteCover(url: string | null) {
    if (url && inlineImageUrls.includes(url)) {
      const confirmed = window.confirm("This image is currently used inside the article. Remove its inline placement before setting it as the cover.");
      if (!confirmed) return;
      setForm((prev) => ({ ...prev, content: removeRichArticleImagePlacement(prev.content, url) }));
    }
    setForm((prev) => ({ ...prev, coverUrl: url, images: url ? prev.images.filter((image) => image.url !== url) : prev.images }));
  }

  function openNew() {
    setForm(EMPTY);
    setEditing("new");
    setError(null);
  }

  function openEdit(post: AdminPost) {
    setForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      category: post.category,
      coverUrl: post.coverUrl,
      content: post.content,
      readMinutes: post.readMinutes,
      seoTitle: post.seoTitle ?? "",
      seoDescription: post.seoDescription ?? "",
      isPublished: post.isPublished,
      images: post.images,
    });
    setEditing(post.id);
    setError(null);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const payload = { ...form, coverUrl: form.coverUrl ?? "" };
    const response = await fetch("/api/admin/posts", {
      method: editing === "new" ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing === "new" ? payload : { ...payload, id: editing }),
    });
    const result = await response.json();
    setSaving(false);
    if (!response.ok) {
      setError(result.message || "Không lưu được bài viết");
      return;
    }
    setEditing(null);
    router.refresh();
  }

  async function togglePublish(post: AdminPost) {
    await fetch("/api/admin/posts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: post.id, isPublished: !post.isPublished }),
    });
    router.refresh();
  }

  async function remove(post: AdminPost) {
    if (!window.confirm("Xóa vĩnh viễn bài “" + post.title + "”?")) return;
    await fetch("/api/admin/posts", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: post.id }),
    });
    router.refresh();
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Câu chuyện</p>
          <h1 className="mt-1 text-[26px]">Bài viết</h1>
          <p className="mt-1 text-[14px] text-muted">
            {posts.length} bài · {posts.filter((post) => post.isPublished).length} đang hiển thị công khai
          </p>
        </div>
        <button type="button" className="btn btn-brand" onClick={openNew}>
          <FilePlus2 size={16} />
          Viết bài mới
        </button>
      </div>

      {editing && (
        <form onSubmit={save} className="card mt-6 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px]">{editing === "new" ? "Bài viết mới" : "Sửa bài viết"}</h2>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(null)}>
              <X size={15} />
              Đóng
            </button>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-[2fr_1fr]">
            <div className="space-y-4">
              <div>
                <label className="field-label" htmlFor="post-title">
                  Tiêu đề
                </label>
                <input
                  id="post-title"
                  className="field"
                  value={form.title}
                  onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="field-label" htmlFor="post-excerpt">
                  Tóm tắt
                </label>
                <textarea
                  id="post-excerpt"
                  className="field min-h-[80px]"
                  value={form.excerpt}
                  onChange={(event) => setForm((prev) => ({ ...prev, excerpt: event.target.value }))}
                  required
                />
              </div>
              <PostContentEditor
                key={editing}
                value={form.content}
                onChange={(content) => setForm((prev) => ({ ...prev, content }))}
                images={form.images}
                coverUrl={form.coverUrl}
              />
            </div>

            <div className="space-y-4">
              <div>
                <label className="field-label" htmlFor="post-category">
                  Chuyên mục
                </label>
                <select
                  id="post-category"
                  className="field"
                  value={form.category}
                  onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="post-slug">
                  Đường dẫn (slug)
                </label>
                <input
                  id="post-slug"
                  className="field font-mono text-[13px]"
                  value={form.slug}
                  placeholder="tự sinh từ tiêu đề"
                  onChange={(event) => setForm((prev) => ({ ...prev, slug: event.target.value }))}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="post-read">
                  Thời gian đọc (phút)
                </label>
                <input
                  id="post-read"
                  type="number"
                  min={1}
                  max={60}
                  className="field"
                  value={form.readMinutes}
                  onChange={(event) => setForm((prev) => ({ ...prev, readMinutes: Number(event.target.value) || 1 }))}
                />
              </div>
              <UploadField
                label="Ảnh bìa"
                hint="Ảnh chính cho thẻ bài viết, đầu trang, Open Graph và BlogPosting JSON-LD. JPG, PNG hoặc WebP · tối đa 8 MB."
                accept="image/jpeg,image/png,image/webp"
                folder="blog"
                kind="image"
                endpoint="/api/admin/blog-images"
                value={form.coverUrl}
                onChange={promoteCover}
                preview="image"
              />
              <PostImageManager
                title={form.title}
                coverUrl={form.coverUrl}
                images={form.images}
                inlineImageUrls={inlineImageUrls}
                onRemoveInlinePlacement={(url) => setForm((prev) => ({ ...prev, content: removeRichArticleImagePlacement(prev.content, url) }))}
                onChange={({ coverUrl, images }) => setForm((prev) => ({ ...prev, coverUrl, images }))}
              />
              <div>
                <label className="field-label" htmlFor="post-seo-title">
                  Tiêu đề SEO
                </label>
                <input
                  id="post-seo-title"
                  className="field"
                  maxLength={70}
                  value={form.seoTitle}
                  onChange={(event) => setForm((prev) => ({ ...prev, seoTitle: event.target.value }))}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="post-seo-desc">
                  Mô tả SEO
                </label>
                <textarea
                  id="post-seo-desc"
                  className="field min-h-[70px]"
                  maxLength={160}
                  value={form.seoDescription}
                  onChange={(event) => setForm((prev) => ({ ...prev, seoDescription: event.target.value }))}
                />
              </div>
              <label className="flex items-center gap-2 text-[14px] text-body">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(event) => setForm((prev) => ({ ...prev, isPublished: event.target.checked }))}
                />
                Hiển thị công khai trên Câu chuyện
              </label>
            </div>
          </div>

          {error && (
            <p className="mt-4 flex items-start gap-2 border border-brand/35 bg-brand/6 px-3.5 py-2.5 text-sm text-brand" role="alert">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              {error}
            </p>
          )}

          <div className="mt-5 flex gap-2">
            <button type="submit" className="btn btn-brand" disabled={saving}>
              {saving ? <Loader2 size={16} className="animate-spin" /> : null}
              Lưu bài viết
            </button>
          </div>
        </form>
      )}

      <div className="card mt-6 overflow-hidden p-0">
        {posts.length === 0 ? (
          <p className="p-8 text-center text-[14px] text-muted">Chưa có bài viết nào. Bấm “Viết bài mới” để bắt đầu.</p>
        ) : (
          <table className="w-full text-left text-[14px]">
            <thead className="bg-soft text-[12.5px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Bài viết</th>
                <th className="px-4 py-3">Chuyên mục</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3">Cập nhật</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {posts.map((post) => (
                <tr key={post.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink">{post.title}</p>
                    <p className="font-mono text-[12px] text-muted">/blog/{post.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-body">{post.category}</td>
                  <td className="px-4 py-3">
                    <span className={post.isPublished ? "badge badge-success" : "badge"}>
                      {post.isPublished ? "Công khai" : "Bản nháp"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted">{formatDate(post.updatedAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => togglePublish(post)}>
                        {post.isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
                        {post.isPublished ? "Ẩn" : "Đăng"}
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => openEdit(post)}>
                        <Pencil size={14} />
                        Sửa
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm text-brand" onClick={() => remove(post)}>
                        <Trash2 size={14} />
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
