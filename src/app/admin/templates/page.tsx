import { prisma } from "@/lib/prisma";
import { TemplateManager } from "@/components/admin/TemplateManager";

export default async function AdminTemplatesPage() {
  const templates = await prisma.template.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { projects: true } } },
  });

  return (
    <div className="p-6 md:p-10">
      <TemplateManager
        templates={templates.map((template) => ({
          id: template.id,
          slug: template.slug,
          name: template.name,
          description: template.description,
          coverUrl: template.coverUrl,
          season: template.season,
          style: template.style,
          productLine: template.productLine,
          basePrice: template.basePrice,
          accentColor: template.accentColor,
          paperColor: template.paperColor,
          badge: template.badge,
          isActive: template.isActive,
          projectCount: template._count.projects,
        }))}
      />
    </div>
  );
}
