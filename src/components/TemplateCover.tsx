import { CalendarCard } from "@/components/CalendarCard";

export type CoverTemplate = {
  name: string;
  coverUrl: string;
  accentColor: string;
  paperColor: string;
  layout?: string;
  orientation?: string;
  showLunar?: boolean;
};

export function TemplateCover({
  template,
  month = 1,
  year = new Date().getFullYear() + 1,
  compact = false,
  showQr = false,
  qrValue,
  caption,
  maxWidth = "260px",
  highlightDays,
}: {
  template: CoverTemplate;
  month?: number;
  year?: number;
  compact?: boolean;
  showQr?: boolean;
  qrValue?: string;
  caption?: string | null;
  maxWidth?: string;
  highlightDays?: number[];
}) {
  return (
    <CalendarCard
      month={month}
      year={year}
      imageUrl={template.coverUrl}
      caption={caption}
      accentColor={template.accentColor}
      paperColor={template.paperColor}
      templateName={template.name}
      layout={template.layout ?? "PHOTO_TOP"}
      orientation={template.orientation ?? "PORTRAIT"}
      showLunar={template.showLunar ?? true}
      highlightDays={highlightDays}
      compact={compact}
      showQr={showQr}
      qrValue={qrValue}
      className="mx-auto w-full rounded-md"
      style={{ maxWidth }}
    />
  );
}
