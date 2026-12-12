import { prisma } from "@/lib/prisma";
import { WishModeration } from "@/components/admin/WishModeration";

export default async function AdminWishesPage() {
  const wishes = await prisma.wish.findMany({
    orderBy: { createdAt: "desc" },
    include: { project: { include: { user: true } } },
  });

  return (
    <div className="p-6 md:p-10">
      <p className="eyebrow">Kiểm duyệt nội dung</p>
      <h1 className="mt-3 text-xl md:text-2xl">Lời chúc ({wishes.length})</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
        Ẩn những nội dung không phù hợp trước khi chúng được in vào lịch hoặc hiện trong lớp AR.
      </p>

      <div className="mt-8">
        <WishModeration
          wishes={wishes.map((wish) => ({
            id: wish.id,
            name: wish.name,
            relation: wish.relation,
            avatarUrl: wish.avatarUrl,
            message: wish.message,
            mediaType: wish.mediaType,
            mediaUrl: wish.mediaUrl,
            status: wish.status,
            createdAt: wish.createdAt.toISOString(),
            projectTitle: wish.project.title,
            ownerName: wish.project.user.name,
          }))}
        />
      </div>
    </div>
  );
}
