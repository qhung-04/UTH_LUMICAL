import fs from "node:fs";
import sharp from "sharp";

const [inputFile, outputFile] = process.argv.slice(2);
const items = JSON.parse(fs.readFileSync(inputFile, "utf8"));

const CELL_W = 220;
const CELL_H = 290;
const LABEL_H = 24;
const COLUMNS = 6;

function escapeXml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const cells = [];
const report = [];
for (let index = 0; index < items.length; index += 1) {
  const { label, url } = items[index];
  let tile;
  try {
    const response = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
    const type = response.headers.get("content-type") ?? "";
    if (!response.ok || !type.startsWith("image/")) throw new Error(response.status + " " + type);
    const buffer = Buffer.from(await response.arrayBuffer());
    tile = await sharp(buffer).resize(CELL_W, CELL_H - LABEL_H, { fit: "cover" }).png().toBuffer();
    report.push("OK   " + label);
  } catch (error) {
    tile = await sharp({ create: { width: CELL_W, height: CELL_H - LABEL_H, channels: 3, background: "#c0392b" } }).png().toBuffer();
    report.push("FAIL " + label + " (" + error.message + ")");
  }
  const labelSvg = Buffer.from(
    `<svg width="${CELL_W}" height="${LABEL_H}"><rect width="100%" height="100%" fill="#221d17"/><text x="6" y="17" font-size="13" font-family="Arial" fill="#ffffff">${escapeXml(String(index + 1) + ". " + label).slice(0, 34)}</text></svg>`,
  );
  const column = index % COLUMNS;
  const row = Math.floor(index / COLUMNS);
  cells.push({ input: tile, left: column * CELL_W, top: row * CELL_H });
  cells.push({ input: labelSvg, left: column * CELL_W, top: row * CELL_H + CELL_H - LABEL_H });
}

const rows = Math.ceil(items.length / COLUMNS);
await sharp({ create: { width: COLUMNS * CELL_W, height: rows * CELL_H, channels: 3, background: "#ffffff" } })
  .composite(cells)
  .jpeg({ quality: 82 })
  .toFile(outputFile);

console.log(report.join("\n"));
console.log("Đã ghép " + items.length + " ảnh vào " + outputFile);
