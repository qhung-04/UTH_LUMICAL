type Gtag = (...args: unknown[]) => void;

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: Gtag;
};

export type AnalyticsEventParameters = Record<string, string | number | boolean | undefined>;

const PUBLIC_QUERY_PARAMETERS = new Set(["layout", "line", "page", "price", "season", "sort", "style"]);
const initializedMeasurementIds = new Set<string>();

function analyticsWindow() {
  return window as AnalyticsWindow;
}

function disableFlag(measurementId: string) {
  return "ga-disable-" + measurementId;
}

export function isValidMeasurementId(value: string | undefined): value is string {
  return typeof value === "string" && /^G-[A-Z0-9]+$/i.test(value);
}

export function setGoogleAnalyticsDisabled(measurementId: string, disabled: boolean) {
  (window as unknown as Record<string, unknown>)[disableFlag(measurementId)] = disabled;
}

export function initializeGoogleAnalytics(measurementId: string) {
  const target = analyticsWindow();
  target.dataLayer ??= [];
  target.gtag ??= function () {
    target.dataLayer?.push(arguments as unknown as unknown[]);
  };

  if (initializedMeasurementIds.has(measurementId)) return;
  target.gtag("js", new Date());
  target.gtag("config", measurementId, { send_page_view: false });
  initializedMeasurementIds.add(measurementId);
}

export function buildAnalyticsPath(pathname: string, search: string) {
  const source = new URLSearchParams(search);
  const safe = new URLSearchParams();

  for (const [key, value] of source) {
    if (PUBLIC_QUERY_PARAMETERS.has(key)) safe.append(key, value);
  }

  const query = safe.toString();
  return query ? pathname + "?" + query : pathname;
}

export function pageview(measurementId: string, path: string, referrer?: string) {
  const target = analyticsWindow();
  if (!target.gtag) return;

  target.gtag("event", "page_view", {
    page_title: document.title,
    page_location: new URL(path, window.location.origin).href,
    page_referrer: referrer || undefined,
    send_to: measurementId,
  });
}

export function event(
  measurementId: string,
  name: string,
  parameters: AnalyticsEventParameters = {},
) {
  analyticsWindow().gtag?.("event", name, { ...parameters, send_to: measurementId });
}
