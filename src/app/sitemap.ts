import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

type ChangeFrequency = "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";

const STATIC_ROUTES: { path: string; priority: number; changeFrequency: ChangeFrequency }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/tuy-chinh", priority: 0.9, changeFrequency: "weekly" },
  { path: "/artivive", priority: 0.8, changeFrequency: "monthly" },
  { path: "/huong-dan", priority: 0.8, changeFrequency: "monthly" },
  { path: "/blog", priority: 0.7, changeFrequency: "weekly" },
  { path: "/gioi-thieu", priority: 0.6, changeFrequency: "monthly" },
  { path: "/lien-he", priority: 0.5, changeFrequency: "yearly" },
  { path: "/chinh-sach", priority: 0.3, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [templates, posts] = await Promise.all([
    prisma.template.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { slug: true },
    }),
    prisma.post.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: "desc" },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  return [
    ...STATIC_ROUTES.map((route) => ({
      url: SITE_URL + route.path,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...templates.map((template) => ({
      url: SITE_URL + "/templates/" + template.slug,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...posts.map((post) => ({
      url: SITE_URL + "/blog/" + post.slug,
      lastModified: post.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
