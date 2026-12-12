import fs from "node:fs";
import sharp from "sharp";

const SOURCE = "public/logo-lumical.png";
const BACKGROUND = { r: 251, g: 246, b: 236, alpha: 1 };

async function squareIcon(size, padRatio) {
  const trimmed = await sharp(SOURCE).trim().toBuffer();
  const meta = await sharp(trimmed).metadata();
  const inner = Math.round(size * (1 - padRatio * 2));
  const scale = Math.min(inner / meta.width, inner / meta.height);
  const width = Math.round(meta.width * scale);
  const height = Math.round(meta.height * scale);
  const resized = await sharp(trimmed).resize(width, height, { fit: "inside" }).toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: BACKGROUND } })
    .composite([{ input: resized, left: Math.round((size - width) / 2), top: Math.round((size - height) / 2) }])
    .png()
    .toBuffer();
}

function buildIco(pngBuffers) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngBuffers.length, 4);
  const entries = [];
  let offset = 6 + 16 * pngBuffers.length;
  for (const { size, buffer } of pngBuffers) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(buffer.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += buffer.length;
  }
  return Buffer.concat([header, ...entries, ...pngBuffers.map((item) => item.buffer)]);
}

const icon512 = await squareIcon(512, 0.08);
const apple180 = await squareIcon(180, 0.1);
const png48 = await squareIcon(48, 0.06);
const png32 = await squareIcon(32, 0.05);
const png16 = await squareIcon(16, 0.02);

fs.writeFileSync("src/app/icon.png", icon512);
fs.writeFileSync("src/app/apple-icon.png", apple180);
fs.writeFileSync("public/favicon.ico", buildIco([
  { size: 16, buffer: png16 },
  { size: 32, buffer: png32 },
  { size: 48, buffer: png48 },
]));
fs.writeFileSync("public/favicon-512.png", icon512);
if (fs.existsSync("src/app/icon.svg")) fs.unlinkSync("src/app/icon.svg");
console.log("Đã tạo src/app/icon.png, src/app/apple-icon.png, public/favicon.ico, public/favicon-512.png và gỡ icon.svg cũ");
