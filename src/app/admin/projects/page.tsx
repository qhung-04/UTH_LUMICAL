import Link from "next/link";
import { ScanLine, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { cx, formatDate } from "@/lib/utils";

export default async function AdminProjectsPage() {
  const projects = await prisma.calendarProject.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      user: true,
      template: true,
      months: true,
      _count: { select: { wishes: true, orders: true, scanLogs: true } },
    },
  });

  return (
    <div className="p-6 md:p-10">
      <p className="eyebrow">Bộ lịch trong hệ thống</p>
      <h1 className="mt-3 text-xl md:text-2xl">Bộ lịch ({projects.length})</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
        Mỗi bộ lịch có một mã quét độc bản. Dùng nút quét test để kiểm tra nội dung AR trước khi đóng gói.
      </p>

      <div className="mt-8 overflow-x-auto border border-line bg-white rounded-md">
        <table className="w-full min-w-[900px] text-left">
          <thead>
            <tr className="border-b border-line bg-soft">
              {["Bộ lịch", "Chủ sở hữu", "Mẫu", "Tiến độ", "Lời chúc", "Lượt quét", "Mã quét", "Cập nhật", ""].map(
                (header) => (
                  <th key={header} className="px-4 py-3 spec text-muted">
                    {header}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => {
              const filled = project.months.filter((month) => month.imageUrl).length;
              return (
                <tr key={project.id} className="border-b border-line last:border-b-0 hover:bg-soft">
                  <td className="max-w-[220px] px-4 py-3">
                    <Link href={ "/admin/projects/" + project.id} className="block truncate text-sm font-semibold hover:text-brand">
                      {project.title}
                    </Link>
                    <span
                      className={cx(
                        "badge mt-1",
                        project.status === "ORDERED" ? "badge-success" : "badge-outline",
                      )}
                    >
                      {project.status === "ORDERED" ? "Đã đặt in" : "Bản nháp"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">{project.user.name}</td>
                  <td className="px-4 py-3 text-sm">{project.template.name}</td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2">
                      <span className="h-1 w-20 bg-soft">
                        <span className="block h-full bg-brand" style={{ width: (filled / 12) * 100 + "%" }} />
                      </span>
                      <span className="font-mono text-[11px] text-muted">{filled}/12</span>
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-1.5 font-mono text-sm">
                      <Users size={12} className="text-muted" />
                      {project._count.wishes}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-sm">{project._count.scanLogs}</td>
                  <td className="px-4 py-3 font-mono text-[12px] text-muted">{project.shareToken}</td>
                  <td className="px-4 py-3 spec text-muted">{formatDate(project.updatedAt)}</td>
                  <td className="px-4 py-3">
                    <Link href={ "/admin/projects/" + project.id} className="chip">
                      <ScanLine size={11} />
                      Quản lý AR
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
