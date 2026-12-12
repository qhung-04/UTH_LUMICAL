import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { SITE } from "@/lib/constants";
import { SITE_URL } from "@/lib/seo";
import { LanguageProvider } from "@/components/LanguageProvider";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";

const DEFAULT_TITLE = "Lịch AR để bàn in ảnh gia đình, quét ra video | " + SITE.name;
const DEFAULT_DESCRIPTION =
  "Lịch để bàn in ảnh gia đình theo yêu cầu, quét bằng điện thoại để xem video, nghe lời nhắn và mở ngày kỷ niệm ngay trên tờ lịch. Quà tặng bố mẹ, người yêu, bé yêu từ 120.000đ.";

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
const ENABLE_GOOGLE_ANALYTICS =
  process.env.NODE_ENV === "production" && Boolean(GA_MEASUREMENT_ID && /^G-[A-Z0-9]+$/i.test(GA_MEASUREMENT_ID));

const THEME_BOOTSTRAP = `try { const theme = localStorage.getItem("lumical-theme"); document.documentElement.dataset.theme = theme === "dark" ? "dark" : "light"; } catch { document.documentElement.dataset.theme = "light"; }`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s | " + SITE.name,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE.name,
  category: "shopping",
  keywords: [
    "lịch AR",
    "lịch để bàn in ảnh",
    "lịch để bàn có video",
    "lịch in ảnh gia đình",
    "lịch để bàn theo yêu cầu",
    "quà tặng bố mẹ có video",
    "lịch đầy tháng cho bé",
    "lịch tương tác AR",
    "LumiCal",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: SITE.name,
    url: SITE_URL,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="vi"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
      </head>
      <body>
        <LanguageProvider>{children}</LanguageProvider>
        {ENABLE_GOOGLE_ANALYTICS && GA_MEASUREMENT_ID ? (
          <Suspense fallback={null}>
            <GoogleAnalytics measurementId={GA_MEASUREMENT_ID} />
          </Suspense>
        ) : null}
      </body>
    </html>
  );
}
