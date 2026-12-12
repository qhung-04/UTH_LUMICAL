import { BlogCommentModeration } from "@/components/admin/BlogCommentModeration";

export default function AdminBlogCommentsPage() {
  return (
    <div className="p-6 md:p-10">
      <p className="eyebrow">Kiểm duyệt nội dung</p>
      <h1 className="mt-3 text-xl md:text-2xl">Bình luận blog</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">Bình luận chỉ xuất hiện công khai sau khi được duyệt.</p>
      <div className="mt-8"><BlogCommentModeration /></div>
    </div>
  );
}
