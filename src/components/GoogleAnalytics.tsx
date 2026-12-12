"use client";

import { useEffect, useMemo, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Script from "next/script";
import { NOINDEX_PATHS } from "@/lib/seo";
import {
  buildAnalyticsPath,
  initializeGoogleAnalytics,
  pageview,
  setGoogleAnalyticsDisabled,
} from "@/lib/analytics/googleAnalytics";

function isPrivatePath(pathname: string) {
  return NOINDEX_PATHS.some((prefix) => pathname === prefix || pathname.startsWith(prefix + "/"));
}

export function GoogleAnalytics({ measurementId }: { measurementId: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const privatePath = isPrivatePath(pathname);
  const analyticsPath = useMemo(() => buildAnalyticsPath(pathname, search), [pathname, search]);
  const previousLocation = useRef<string | undefined>(undefined);
  const lastPageview = useRef<string | undefined>(undefined);

  useEffect(() => {
    setGoogleAnalyticsDisabled(measurementId, privatePath);
    if (privatePath) return;

    initializeGoogleAnalytics(measurementId);
    if (lastPageview.current === analyticsPath) return;

    pageview(measurementId, analyticsPath, previousLocation.current || document.referrer);
    previousLocation.current = new URL(analyticsPath, window.location.origin).href;
    lastPageview.current = analyticsPath;
  }, [analyticsPath, measurementId, privatePath]);

  if (privatePath) return null;

  return (
    <Script
      id="lumical-google-analytics"
      src={"https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(measurementId)}
      strategy="afterInteractive"
    />
  );
}
