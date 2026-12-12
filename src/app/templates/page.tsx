import { redirect } from "next/navigation";

type SearchParams = {
  season?: string;
  style?: string;
  line?: string;
  layout?: string;
  price?: string;
  q?: string;
  sort?: string;
};

export default async function TemplatesRedirect({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string" && value.length > 0) query.set(key, value);
  }
  const suffix = query.toString();
  redirect(suffix ? "/tuy-chinh?" + suffix : "/tuy-chinh");
}
