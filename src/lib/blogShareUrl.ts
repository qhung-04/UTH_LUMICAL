import { absoluteUrl, SITE_URL } from "@/lib/seo";

const SAFE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function blogCanonicalUrl(slug: string) {
  if (!SAFE_SLUG.test(slug)) throw new Error("Invalid blog slug for canonical URL");
  const url = new URL(absoluteUrl(`/blog/${slug}`));
  const site = new URL(SITE_URL);
  if (url.origin !== site.origin || url.search || url.hash || url.username || url.password) {
    throw new Error("Invalid canonical blog URL configuration");
  }
  return url.href;
}
