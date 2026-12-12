import { ALL_TEMPLATES } from "./all-templates";
import { PHOTO_IDS } from "./photos";

const SEASONS = ["SPRING", "SUMMER", "AUTUMN", "WINTER", "ALL"];
const STYLES = [
  "MINIMALIST",
  "VINTAGE",
  "LUNAR",
  "CALLIGRAPHY",
  "LANDSCAPE",
  "TRAVEL",
  "BOTANICAL",
  "WATERCOLOR",
  "FILM",
  "NEWSPAPER",
  "ANIME",
  "CHIBI",
  "KIDS",
  "PET",
  "FOOD",
  "ZODIAC",
  "WEDDING",
  "CORPORATE",
];
const LINES = ["CARD_WOOD", "DESK_FLIP", "BLOC", "WALL_POSTER", "WALL_7SHEET", "MINI_STAND", "POCKET"];
const LAYOUTS = ["PHOTO_TOP", "CALENDAR_TOP", "PHOTO_LEFT", "PHOTO_RIGHT", "PHOTO_FULL", "PHOTO_SPLIT", "GRID_QUARTER", "POLAROID", "STRIP_FILM", "CIRCLE_PHOTO", "TWO_MONTH", "SIDE_NOTES", "BLOC_DAY"];
const ORIENTATIONS = ["PORTRAIT", "LANDSCAPE", "SQUARE", "TALL"];

const problems: string[] = [];
const seenSlugs = new Map<string, number>();
const seenNames = new Map<string, number>();

ALL_TEMPLATES.forEach((template, index) => {
  const at = "[" + index + " " + template.slug + "] ";

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(template.slug)) problems.push(at + "slug sai định dạng");
  if (seenSlugs.has(template.slug)) problems.push(at + "slug trùng với mẫu " + seenSlugs.get(template.slug));
  seenSlugs.set(template.slug, index);

  const nameKey = template.name.trim().toLowerCase();
  if (seenNames.has(nameKey)) problems.push(at + "tên trùng với mẫu " + seenNames.get(nameKey));
  seenNames.set(nameKey, index);

  if (!SEASONS.includes(template.season)) problems.push(at + "season không hợp lệ: " + template.season);
  if (!STYLES.includes(template.style)) problems.push(at + "style không hợp lệ: " + template.style);
  if (!LINES.includes(template.productLine)) problems.push(at + "productLine không hợp lệ: " + template.productLine);
  if (!LAYOUTS.includes(template.layout)) problems.push(at + "layout không hợp lệ: " + template.layout);
  if (!ORIENTATIONS.includes(template.orientation))
    problems.push(at + "orientation không hợp lệ: " + template.orientation);

  if (template.productLine === "BLOC" && template.layout !== "BLOC_DAY")
    problems.push(at + "dòng BLOC phải dùng layout BLOC_DAY");
  if (template.productLine !== "BLOC" && template.layout === "BLOC_DAY")
    problems.push(at + "layout BLOC_DAY chỉ dành cho dòng BLOC");

  if (!Number.isInteger(template.photo) || template.photo < 1 || template.photo > PHOTO_IDS.length)
    problems.push(at + "photo ngoài khoảng 1–" + PHOTO_IDS.length + ": " + template.photo);

  if (!Array.isArray(template.gallery) || template.gallery.length !== 3)
    problems.push(at + "gallery phải có đúng 3 phần tử");
  else
    template.gallery.forEach((item) => {
      if (!Number.isInteger(item) || item < 1 || item > PHOTO_IDS.length)
        problems.push(at + "gallery có chỉ số ngoài khoảng: " + item);
    });

  if (!/^#[0-9A-Fa-f]{6}$/.test(template.accentColor)) problems.push(at + "accentColor sai: " + template.accentColor);
  if (!/^#[0-9A-Fa-f]{6}$/.test(template.paperColor)) problems.push(at + "paperColor sai: " + template.paperColor);

  if (template.basePrice < 50000 || template.basePrice > 2000000) problems.push(at + "giá bất thường: " + template.basePrice);
  if (template.sheetCount < 1 || template.sheetCount > 400) problems.push(at + "sheetCount bất thường");

  if (template.description.trim().length < 40) problems.push(at + "mô tả quá ngắn");
  if (template.name.trim().length < 4) problems.push(at + "tên quá ngắn");
  if (template.sizeLabel.trim().length < 4) problems.push(at + "sizeLabel quá ngắn");
});

const byLine = new Map<string, number>();
const byStyle = new Map<string, number>();
const byLayout = new Map<string, number>();
ALL_TEMPLATES.forEach((template) => {
  byLine.set(template.productLine, (byLine.get(template.productLine) ?? 0) + 1);
  byStyle.set(template.style, (byStyle.get(template.style) ?? 0) + 1);
  byLayout.set(template.layout, (byLayout.get(template.layout) ?? 0) + 1);
});

console.log("Tổng số mẫu: " + ALL_TEMPLATES.length);
console.log("Theo dòng sản phẩm: " + [...byLine.entries()].map(([k, v]) => k + "=" + v).join(", "));
console.log("Theo bố cục: " + [...byLayout.entries()].map(([k, v]) => k + "=" + v).join(", "));
console.log("Số phong cách khác nhau: " + byStyle.size + "/" + STYLES.length);

if (problems.length > 0) {
  console.log("\nCÓ " + problems.length + " LỖI:");
  problems.forEach((item) => console.log("  - " + item));
  process.exit(1);
}

console.log("\nToàn bộ dữ liệu mẫu hợp lệ.");
