import {
  LAYOUTS,
  MONTH_LABELS,
  ORIENTATIONS,
  ORDER_STATUS,
  PAYMENT_STATUS,
  PRODUCT_LINES,
  SEASONS,
  STYLES,
  WOOD_BASES,
} from "./constants";

export function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat("vi-VN").format(value) + " ₫";
}

export function formatDate(value: Date | string | null | undefined) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(date);
}

export function formatDateTime(value: Date | string | null | undefined) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function monthLabel(month: number) {
  return MONTH_LABELS[month - 1] ?? "Tháng " + month;
}

function labelFrom(list: ReadonlyArray<{ value: string; label: string }>, value: string) {
  return list.find((item) => item.value === value)?.label ?? value;
}

export const seasonLabel = (value: string) => labelFrom(SEASONS, value);
export const styleLabel = (value: string) => labelFrom(STYLES, value);
export const productLineLabel = (value: string) => labelFrom(PRODUCT_LINES, value);
export const layoutLabel = (value: string) => labelFrom(LAYOUTS, value);
export const orientationLabel = (value: string) => labelFrom(ORIENTATIONS, value);
export const woodLabel = (value: string) => labelFrom(WOOD_BASES, value);
export const orderStatusLabel = (value: string) => labelFrom(ORDER_STATUS, value);
export const paymentStatusLabel = (value: string) => labelFrom(PAYMENT_STATUS, value);

export function orderStatusIndex(value: string) {
  return ORDER_STATUS.findIndex((item) => item.value === value);
}

export function woodExtra(value: string) {
  return WOOD_BASES.find((item) => item.value === value)?.extra ?? 0;
}

export function woodHex(value: string) {
  return WOOD_BASES.find((item) => item.value === value)?.hex ?? "#B08B5C";
}

export function daysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

export function firstWeekdayOffset(year: number, month: number) {
  const day = new Date(year, month - 1, 1).getDay();
  return (day + 6) % 7;
}

export function buildMonthGrid(year: number, month: number) {
  const offset = firstWeekdayOffset(year, month);
  const total = daysInMonth(year, month);
  const cells: Array<number | null> = Array(offset).fill(null);
  for (let day = 1; day <= total; day += 1) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function secureRandomInt(maxExclusive: number) {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0 || maxExclusive > 0x1_0000_0000) {
    throw new Error("INVALID_RANDOM_RANGE");
  }

  const cryptoApi = globalThis.crypto;
  if (!cryptoApi?.getRandomValues) throw new Error("CRYPTO_UNAVAILABLE");

  const range = 0x1_0000_0000;
  const limit = Math.floor(range / maxExclusive) * maxExclusive;
  const values = new Uint32Array(1);
  do {
    cryptoApi.getRandomValues(values);
  } while (values[0] >= limit);
  return values[0] % maxExclusive;
}

export function randomToken(length = 12) {
  const alphabet = "abcdefghijkmnopqrstuvwxyz23456789";
  let output = "";
  for (let index = 0; index < length; index += 1) {
    output += alphabet[secureRandomInt(alphabet.length)];
  }
  return output;
}

export function randomPin() {
  return String(100000 + secureRandomInt(900000));
}

export function orderCode() {
  const now = new Date();
  const stamp =
    String(now.getFullYear()).slice(2) +
    String(now.getMonth() + 1).padStart(2, "0") +
    String(now.getDate()).padStart(2, "0");
  return "PC" + stamp + (1000 + secureRandomInt(9000));
}

export const VN_PHONE = /^0(3[2-9]|5[25689]|7[06-9]|8[1-9]|9[0-9])\d{7}$/;

export function isVietnamPhone(value: string) {
  return VN_PHONE.test(value.replace(/[\s.-]/g, ""));
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function parseJsonArray(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isUnlocked(unlockAt: Date | string | null | undefined) {
  if (!unlockAt) return true;
  const date = typeof unlockAt === "string" ? new Date(unlockAt) : unlockAt;
  return date.getTime() <= Date.now();
}

export function countdownParts(target: Date | string) {
  const date = typeof target === "string" ? new Date(target) : target;
  const diff = Math.max(0, date.getTime() - Date.now());
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
  };
}

export type BankConfig = {
  bankId: string;
  bankName: string;
  accountNo: string;
  accountName: string;
  configured: boolean;
};

export function vietQrUrl(amount: number, description: string, bank: BankConfig) {
  const bankId = bank.bankId;
  const account = bank.accountNo;
  const name = bank.accountName;
  return (
    "https://img.vietqr.io/image/" +
    bankId +
    "-" +
    account +
    "-compact2.png?amount=" +
    amount +
    "&addInfo=" +
    encodeURIComponent(description) +
    "&accountName=" +
    encodeURIComponent(name)
  );
}

export function qrImageUrl(value: string, size = 160) {
  return (
    "https://api.qrserver.com/v1/create-qr-code/?size=" + size + "x" + size + "&margin=0&data=" + encodeURIComponent(value)
  );
}

export function avatarFallback(seed: string) {
  return (
    "https://api.dicebear.com/9.x/notionists/svg?seed=" +
    encodeURIComponent(seed) +
    "&backgroundColor=f1eae0,e8dece,faf6f0"
  );
}

export function placeholderPhoto(seed: string, width = 800, height = 1000) {
  return "https://picsum.photos/seed/" + encodeURIComponent(seed) + "/" + width + "/" + height;
}

export function priceNote(productLine: string, sheetCount: number) {
  if (productLine === "CARD_WOOD") return "đã gồm " + sheetCount + " thẻ và đế gỗ";
  if (productLine === "DESK_FLIP") return "đã gồm " + sheetCount + " tờ và chân gáy lò xo";
  if (productLine === "BLOC") return "đã gồm bìa treo và khối bloc " + sheetCount + " tờ";
  if (productLine === "WALL_POSTER" || productLine === "WALL_7SHEET") return "đã gồm " + sheetCount + " tờ và bộ nẹp treo";
  if (productLine === "MINI_STAND") return "đã gồm " + sheetCount + " tờ và chân chống";
  return "đã gồm " + sheetCount + " tờ, khổ bỏ túi";
}
