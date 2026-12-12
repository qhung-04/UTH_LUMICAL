import fs from "node:fs";
import sharp from "sharp";

const WIDTH = 1200;
const HEIGHT = 630;
const PHOTOS = [
  "https://images.pexels.com/photos/37764206/pexels-photo-37764206.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=560&h=520",
  "https://images.pexels.com/photos/36249211/pexels-photo-36249211.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=560&h=520",
  "https://images.pexels.com/photos/20434332/pexels-photo-20434332.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=560&h=520",
  "https://images.pexels.com/photos/29449581/pexels-photo-29449581.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=560&h=520",
];

const TILE_W = 262;
const TILE_H = 244;
const GAP = 16;
const GRID_LEFT = WIDTH - 60 - TILE_W * 2 - GAP;
const GRID_TOP = Math.round((HEIGHT - TILE_H * 2 - GAP) / 2);

function roundedMask(width, height, radius) {
  return Buffer.from(
    `<svg width="${width}" height="${height}"><rect width="${width}" height="${height}" rx="${radius}" ry="${radius}" fill="#fff"/></svg>`,
  );
}

async function photoTile(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Không tải được ảnh " + url);
  const buffer = Buffer.from(await response.arrayBuffer());
  return sharp(buffer)
    .resize(TILE_W, TILE_H, { fit: "cover", position: "attention" })
    .composite([{ input: roundedMask(TILE_W, TILE_H, 18), blend: "dest-in" }])
    .png()
    .toBuffer();
}

const tiles = await Promise.all(PHOTOS.map(photoTile));
const logo = await sharp("public/logo-lumical.png").resize({ height: 230 }).toBuffer();

const text = Buffer.from(`<svg width="${WIDTH}" height="${HEIGHT}">
  <text x="70" y="382" font-family="Segoe UI, Arial, sans-serif" font-size="46" font-weight="700" fill="#2A231C">Lịch AR để bàn</text>
  <text x="70" y="436" font-family="Segoe UI, Arial, sans-serif" font-size="46" font-weight="700" fill="#C0392B">in ảnh gia đình</text>
  <text x="70" y="486" font-family="Segoe UI, Arial, sans-serif" font-size="25" fill="#514738">Quét điện thoại là video kỷ niệm hiện lên</text>
  <text x="70" y="524" font-family="Segoe UI, Arial, sans-serif" font-size="25" fill="#514738">ngay trên tờ lịch · giá từ 120.000đ</text>
  <text x="70" y="580" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" fill="#B7894A">lichthietkelumical.com</text>
</svg>`);

const image = await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 4, background: "#FBF6EC" } })
  .composite([
    { input: logo, left: 60, top: 60 },
    { input: text, left: 0, top: 0 },
    ...tiles.map((tile, index) => ({
      input: tile,
      left: GRID_LEFT + (index % 2) * (TILE_W + GAP),
      top: GRID_TOP + Math.floor(index / 2) * (TILE_H + GAP),
    })),
  ])
  .png({ compressionLevel: 9 })
  .toBuffer();

fs.writeFileSync("src/app/opengraph-image.png", image);
fs.writeFileSync("src/app/twitter-image.png", image);
console.log("Đã tạo src/app/opengraph-image.png và twitter-image.png " + WIDTH + "x" + HEIGHT);
