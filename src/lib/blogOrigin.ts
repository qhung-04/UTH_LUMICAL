import { SITE_URL } from "./seo";

function isHttpOrigin(url: URL) {
  return (url.protocol === "http:" || url.protocol === "https:") && url.origin !== "null";
}

export function isSameOriginRequestForSiteUrl(request: Request, configuredSiteUrl: string) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    const parsedOrigin = new URL(origin);
    if (!isHttpOrigin(parsedOrigin) || parsedOrigin.origin !== origin) return false;

    const configuredUrl = new URL(configuredSiteUrl);
    if (!isHttpOrigin(configuredUrl)) return false;

    return parsedOrigin.origin === configuredUrl.origin;
  } catch {
    return false;
  }
}

export function isSameOriginRequest(request: Request) {
  return isSameOriginRequestForSiteUrl(request, SITE_URL);
}
