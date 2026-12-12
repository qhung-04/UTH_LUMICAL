import sharp from "sharp";

const [source, outDir = "public"] = process.argv.slice(2);
if (!source) {
  console.error("Cách dùng: node scripts/make-logo.mjs <ảnh-nguồn.png> [thư-mục-xuất]");
  process.exit(1);
}

const BACKGROUND = [253, 249, 236];
const ALPHA_LOW = 18;
const ALPHA_HIGH = 110;
const CREAM = [251, 246, 236];
const CORAL = [240, 90, 78];

const clampByte = (value) => Math.max(0, Math.min(255, Math.round(value)));

const { data, info } = await sharp(source).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const width = info.width;
const height = info.height;
const transparent = Buffer.alloc(width * height * 4);
const onDark = Buffer.alloc(width * height * 4);

for (let from = 0, to = 0; from < data.length; from += 3, to += 4) {
  const r = data[from];
  const g = data[from + 1];
  const b = data[from + 2];
  const distance = Math.hypot(r - BACKGROUND[0], g - BACKGROUND[1], b - BACKGROUND[2]);
  const alpha = Math.min(1, Math.max(0, (distance - ALPHA_LOW) / (ALPHA_HIGH - ALPHA_LOW)));
  if (alpha === 0) continue;

  const red = clampByte(BACKGROUND[0] + (r - BACKGROUND[0]) / alpha);
  const green = clampByte(BACKGROUND[1] + (g - BACKGROUND[1]) / alpha);
  const blue = clampByte(BACKGROUND[2] + (b - BACKGROUND[2]) / alpha);
  const alphaByte = Math.round(alpha * 255);

  transparent[to] = red;
  transparent[to + 1] = green;
  transparent[to + 2] = blue;
  transparent[to + 3] = alphaByte;

  const warmth = Math.min(1, Math.max(0, (red - Math.max(green, blue) - 60) / 60));
  onDark[to] = clampByte(CREAM[0] + (CORAL[0] - CREAM[0]) * warmth);
  onDark[to + 1] = clampByte(CREAM[1] + (CORAL[1] - CREAM[1]) * warmth);
  onDark[to + 2] = clampByte(CREAM[2] + (CORAL[2] - CREAM[2]) * warmth);
  onDark[to + 3] = alphaByte;
}

function contentRows(buffer) {
  const rows = [];
  for (let y = 0; y < height; y += 1) {
    let filled = false;
    for (let x = 0; x < width && !filled; x += 1) {
      if (buffer[(y * width + x) * 4 + 3] > 127) filled = true;
    }
    rows.push(filled);
  }
  const bands = [];
  let start = -1;
  rows.forEach((filled, y) => {
    if (filled && start < 0) start = y;
    if (!filled && start >= 0) {
      if (y - start > 2) bands.push([start, y - 1]);
      start = -1;
    }
  });
  if (start >= 0) bands.push([start, height - 1]);
  return bands;
}

function columnRange(buffer, top, bottom) {
  let left = width;
  let right = 0;
  for (let y = top; y <= bottom; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (buffer[(y * width + x) * 4 + 3] > 127) {
        if (x < left) left = x;
        if (x > right) right = x;
      }
    }
  }
  return [left, right];
}

function region(top, bottom, pad) {
  const [left, right] = columnRange(transparent, top, bottom);
  const x = Math.max(0, left - pad);
  const y = Math.max(0, top - pad);
  return {
    left: x,
    top: y,
    width: Math.min(width, right + pad + 1) - x,
    height: Math.min(height, bottom + pad + 1) - y,
  };
}

async function save(buffer, area, targetHeight, file) {
  const output = await sharp(buffer, { raw: { width, height, channels: 4 } })
    .extract(area)
    .resize({ height: targetHeight, fit: "inside", withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toBuffer({ resolveWithObject: true });
  await sharp(output.data).toFile(outDir + "/" + file);
  console.log(file + ": " + output.info.width + "x" + output.info.height);
}

const bands = contentRows(transparent);
console.log("Khối nội dung: " + JSON.stringify(bands));
if (bands.length < 2) throw new Error("Không tách được biểu tượng và chữ trong ảnh nguồn");

const fullArea = region(bands[0][0], bands[bands.length - 1][1], 16);
const markArea = region(bands[0][0], bands[0][1], 12);

await save(transparent, fullArea, 600, "logo-lumical.png");
await save(transparent, markArea, 400, "logo-mark.png");
await save(onDark, markArea, 400, "logo-mark-light.png");
