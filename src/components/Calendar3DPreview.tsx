"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ChevronLeft, ChevronRight, Loader2, RotateCcw } from "lucide-react";
import { MONTH_LABELS, WEEKDAY_LABELS } from "@/lib/constants";
import { cx } from "@/lib/utils";
import { buildMonthDays, monthEvents, solarToLunar, yearCanChi } from "@/lib/lunar";

export type PreviewMonth = {
  month: number;
  imageUrl: string | null;
  caption: string | null;
  kind?: "front" | "back" | "month";
  title?: string;
  images?: (string | null)[];
};

function wrapLines(context: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? line + " " + word : word;
    if (context.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
    if (lines.length === maxLines) break;
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

function drawQrPlaceholder(context: CanvasRenderingContext2D, x: number, y: number, size: number, seed: string) {
  context.fillStyle = "#ffffff";
  context.fillRect(x, y, size, size);
  const cells = 13;
  const cell = size / cells;
  let hash = 7;
  for (let index = 0; index < seed.length; index += 1) hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  context.fillStyle = "#2a231c";
  for (let row = 0; row < cells; row += 1) {
    for (let column = 0; column < cells; column += 1) {
      const corner =
        (row < 4 && column < 4) || (row < 4 && column >= cells - 4) || (row >= cells - 4 && column < 4);
      hash = (hash * 1103515245 + 12345) >>> 0;
      const filled = corner ? row === 0 || row === 3 || column === 0 || column === 3 || (row > 0 && row < 3 && column > 0 && column < 3) : hash % 3 === 0;
      if (filled) context.fillRect(x + column * cell, y + row * cell, cell + 0.5, cell + 0.5);
    }
  }
}

type CoverOptions = {
  title: string;
  year: number;
  templateName: string;
  accentColor: string;
  paperColor: string;
  fontFamily: string;
  aspect: number;
  qr: HTMLImageElement | null;
  seed: string;
};

function drawFrontCoverTexture(options: CoverOptions) {
  const { title, year, templateName, accentColor, paperColor, fontFamily, aspect, qr, seed } = options;
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = Math.round(Math.min(1000, Math.max(360, 600 * aspect)));
  const context = canvas.getContext("2d");
  if (!context) return canvas;
  const fonts = CANVAS_FONTS[fontFamily] ?? CANVAS_FONTS.SANS;

  context.fillStyle = paperColor;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = accentColor;
  context.fillRect(0, 0, canvas.width, Math.round(canvas.height * 0.08));

  context.textAlign = "center";
  context.fillStyle = accentColor;
  context.font = "600 16px " + fonts.body;
  context.fillText(templateName.toUpperCase().slice(0, 28), canvas.width / 2, canvas.height * 0.2);

  const titleSize = Math.round(canvas.height * 0.06);
  context.fillStyle = "#2a231c";
  context.font = fonts.display.replace(/\d+px/, titleSize + "px");
  const lines = wrapLines(context, title, canvas.width - 90, 3);
  lines.forEach((line, index) => {
    context.fillText(line, canvas.width / 2, canvas.height * 0.32 + index * titleSize * 1.2);
  });

  context.fillStyle = accentColor;
  context.font = "600 " + Math.round(canvas.height * 0.05) + "px 'Dancing Script', cursive";
  context.fillText(String(year), canvas.width / 2, canvas.height * 0.32 + lines.length * titleSize * 1.2 + titleSize * 0.4);

  const qrSize = Math.round(canvas.width * 0.18);
  const qrX = canvas.width - qrSize - 34;
  const qrY = canvas.height - qrSize - 34;
  if (qr) {
    context.fillStyle = "#ffffff";
    context.fillRect(qrX - 6, qrY - 6, qrSize + 12, qrSize + 12);
    context.drawImage(qr, qrX, qrY, qrSize, qrSize);
  } else {
    drawQrPlaceholder(context, qrX, qrY, qrSize, seed + "tarot");
  }

  context.textAlign = "left";
  context.fillStyle = "#2a231c";
  context.font = "600 15px " + fonts.body;
  const captionLines = wrapLines(context, "Đón nhận tarot ngày hôm nay của bạn nào", canvas.width - qrSize - 100, 3);
  captionLines.forEach((line, index) => {
    context.fillText(line, 34, canvas.height - 34 - (captionLines.length - 1 - index) * 20);
  });

  return canvas;
}

function drawBackCoverTexture(options: CoverOptions & { images: (HTMLImageElement | null)[] }) {
  const { title, year, accentColor, paperColor, fontFamily, aspect, qr, seed, images } = options;
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = Math.round(Math.min(1000, Math.max(360, 600 * aspect)));
  const context = canvas.getContext("2d");
  if (!context) return canvas;
  const fonts = CANVAS_FONTS[fontFamily] ?? CANVAS_FONTS.SANS;

  context.fillStyle = paperColor;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const pad = 26;
  const gap = 8;
  const gridHeight = canvas.height * 0.76;
  const cellWidth = (canvas.width - pad * 2 - gap * 2) / 3;
  const cellHeight = (gridHeight - pad - gap * 3) / 4;
  for (let index = 0; index < 12; index += 1) {
    const column = index % 3;
    const row = Math.floor(index / 3);
    const x = pad + column * (cellWidth + gap);
    const y = pad + row * (cellHeight + gap);
    const image = images[index];
    context.fillStyle = "#e6dfd2";
    context.fillRect(x, y, cellWidth, cellHeight);
    if (image) {
      const scale = Math.max(cellWidth / image.width, cellHeight / image.height);
      const width = image.width * scale;
      const height = image.height * scale;
      context.save();
      context.beginPath();
      context.rect(x, y, cellWidth, cellHeight);
      context.clip();
      context.drawImage(image, x + (cellWidth - width) / 2, y + (cellHeight - height) / 2, width, height);
      context.restore();
    } else {
      context.fillStyle = "#8d8577";
      context.font = "600 14px " + fonts.body;
      context.textAlign = "center";
      context.fillText(String(index + 1), x + cellWidth / 2, y + cellHeight / 2 + 5);
    }
  }

  const qrSize = Math.round(canvas.width * 0.16);
  const qrX = canvas.width - qrSize - pad;
  const qrY = canvas.height - qrSize - pad;
  if (qr) {
    context.fillStyle = "#ffffff";
    context.fillRect(qrX - 5, qrY - 5, qrSize + 10, qrSize + 10);
    context.drawImage(qr, qrX, qrY, qrSize, qrSize);
  } else {
    drawQrPlaceholder(context, qrX, qrY, qrSize, seed + "recap");
  }

  context.textAlign = "left";
  context.fillStyle = "#2a231c";
  context.font = "600 18px " + fonts.body;
  context.fillText(title.slice(0, 30), pad, canvas.height - pad - qrSize / 2);
  context.fillStyle = accentColor;
  context.font = "500 13px " + fonts.body;
  context.fillText("Quét để xem lại 12 tháng · " + year, pad, canvas.height - pad - qrSize / 2 + 22);

  return canvas;
}

const ROMAN_UNITS = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
const ROMAN_TENS = ["", "X", "XX", "XXX"];

function romanNumeral(value: number) {
  return ROMAN_TENS[Math.floor(value / 10)] + ROMAN_UNITS[value % 10];
}

const CANVAS_FONTS: Record<string, { display: string; body: string }> = {
  SANS: { display: "600 46px 'Be Vietnam Pro', system-ui, sans-serif", body: "sans-serif" },
  SERIF: { display: "500 46px 'Playfair Display', Georgia, serif", body: "Georgia, serif" },
  SCRIPT: { display: "600 50px 'Dancing Script', cursive", body: "'Dancing Script', cursive" },
  MONO: { display: "600 42px ui-monospace, Menlo, monospace", body: "ui-monospace, Menlo, monospace" },
};

type PaintOptions = {
  month: number;
  year: number;
  image: HTMLImageElement | null;
  caption: string | null;
  accentColor: string;
  accentColor2: string | null;
  paperColor: string;
  templateName: string;
  highlightDays: number[];
  showLunar: boolean;
  fontFamily: string;
  numeralStyle: string;
  aspect: number;
  qr?: HTMLImageElement | null;
};

function drawCardTexture(options: PaintOptions) {
  const {
    month,
    year,
    image,
    caption,
    accentColor,
    accentColor2,
    paperColor,
    templateName,
    highlightDays,
    showLunar,
    fontFamily,
    numeralStyle,
    aspect,
    qr,
  } = options;

  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = Math.round(Math.min(1000, Math.max(360, 600 * aspect)));
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  const fonts = CANVAS_FONTS[fontFamily] ?? CANVAS_FONTS.SANS;
  const accentFill = (x0: number, y0: number, x1: number, y1: number) => {
    if (!accentColor2 || accentColor2 === accentColor) return accentColor;
    const gradient = context.createLinearGradient(x0, y0, x1, y1);
    gradient.addColorStop(0, accentColor);
    gradient.addColorStop(1, accentColor2);
    return gradient;
  };
  const dayText = (value: number) => (numeralStyle === "ROMAN" ? romanNumeral(value) : String(value));

  context.fillStyle = paperColor;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const pad = 30;
  const photoHeight = Math.round(canvas.height * 0.6);
  const bodyTop = photoHeight + Math.round(canvas.height * 0.02);
  const titleSize = Math.round(canvas.height * 0.052);
  const scaleUnit = canvas.height / 900;
  if (image) {
    const scale = Math.max(canvas.width / image.width, photoHeight / image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    context.save();
    context.beginPath();
    context.rect(0, 0, canvas.width, photoHeight);
    context.clip();
    context.drawImage(image, (canvas.width - width) / 2, (photoHeight - height) / 2, width, height);
    context.restore();
  } else {
    context.fillStyle = "#ded7c8";
    context.fillRect(0, 0, canvas.width, photoHeight);
    context.fillStyle = "#8d8577";
    context.font = "600 30px " + fonts.body;
    context.textAlign = "center";
    context.fillText("Chưa có ảnh", canvas.width / 2, photoHeight / 2);
  }

  const tagHeight = Math.round(40 * Math.max(0.7, scaleUnit));
  context.fillStyle = accentFill(0, 0, 190, tagHeight);
  context.fillRect(0, 0, 200, tagHeight);
  context.fillStyle = "#ffffff";
  context.font = "600 " + Math.round(17 * Math.max(0.75, scaleUnit)) + "px " + fonts.body;
  context.textAlign = "left";
  context.fillText(templateName.slice(0, 18).toUpperCase(), 14, tagHeight * 0.66);

  context.strokeStyle = "rgba(0,0,0,0.12)";
  context.beginPath();
  context.moveTo(0, photoHeight);
  context.lineTo(canvas.width, photoHeight);
  context.stroke();

  context.fillStyle = accentFill(pad, bodyTop, 360, bodyTop + titleSize);
  context.font = fonts.display.replace(/d+px/, titleSize + "px");
  context.textAlign = "left";
  context.fillText(MONTH_LABELS[month - 1], pad, bodyTop + titleSize);

  context.fillStyle = "#6b6659";
  context.font = "500 " + Math.round(titleSize * 0.6) + "px " + fonts.body;
  context.textAlign = "right";
  context.fillText(String(year), canvas.width - pad, bodyTop + titleSize);

  if (showLunar) {
    const lunar = solarToLunar(15, month, year);
    context.textAlign = "left";
    context.font = "500 " + Math.round(titleSize * 0.36) + "px " + fonts.body;
    context.fillStyle = "#8d8577";
    context.fillText("Âm lịch tháng " + lunar.month + " · năm " + yearCanChi(lunar.year), pad, bodyTop + titleSize * 1.5);
  }

  if (caption) {
    context.fillStyle = "#6b6659";
    context.font = "italic " + Math.round(titleSize * 0.46) + "px " + fonts.body;
    context.textAlign = "left";
    context.fillText(caption.slice(0, 34), pad, bodyTop + titleSize * 2.05);
  }

  const cells = buildMonthDays(year, month);
  const gridTop = bodyTop + titleSize * 2.6;
  const cellWidth = (canvas.width - pad * 2) / 7;
  const rowCount = Math.ceil(cells.length / 7);
  const cellHeight = Math.max(18, (canvas.height - gridTop - canvas.height * 0.05) / rowCount);

  context.textAlign = "center";
  context.font = "600 " + Math.round(cellHeight * 0.42) + "px " + fonts.body;
  WEEKDAY_LABELS.forEach((label, index) => {
    context.fillStyle = index === 6 ? accentColor : "#8d8577";
    context.fillText(label, pad + cellWidth * index + cellWidth / 2, gridTop);
  });

  cells.forEach((cell, index) => {
    if (!cell) return;
    const column = index % 7;
    const row = Math.floor(index / 7);
    const x = pad + cellWidth * column + cellWidth / 2;
    const y = gridTop + cellHeight * 0.95 + row * cellHeight;
    const marked = highlightDays.includes(cell.day);
    const red = cell.isSunday || cell.isPublicHoliday;

    context.font = "600 " + Math.round(cellHeight * 0.55) + "px " + fonts.body;

    if (marked) {
      context.fillStyle = accentFill(x - 14, y - 20, x + 14, y + 8);
      context.beginPath();
      context.arc(x, y - cellHeight * 0.18, cellHeight * 0.4, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#ffffff";
      context.fillText(dayText(cell.day), x, y);
    } else if (numeralStyle === "OUTLINE") {
      context.lineWidth = 1;
      context.strokeStyle = red ? accentColor : "#2b2820";
      context.strokeText(dayText(cell.day), x, y);
    } else {
      context.fillStyle = red ? accentColor : "#2b2820";
      context.fillText(dayText(cell.day), x, y);
    }

    if (showLunar) {
      context.font = "500 " + Math.round(cellHeight * 0.32) + "px " + fonts.body;
      context.fillStyle = cell.lunar.day === 1 ? accentColor : "#9a9384";
      context.fillText(cell.lunarLabel, x, y + cellHeight * 0.35);
    }
  });

  if (qr) {
    const qrSize = Math.round(canvas.width * 0.16);
    const qrX = canvas.width - qrSize - 16;
    const qrY = 16;
    context.fillStyle = "#ffffff";
    context.fillRect(qrX - 6, qrY - 6, qrSize + 12, qrSize + 12);
    context.drawImage(qr, qrX, qrY, qrSize, qrSize);
  }

  const events = monthEvents(year, month).slice(0, 2);
  if (events.length > 0) {
    context.textAlign = "left";
    context.font = "500 " + Math.round(Math.max(10, cellHeight * 0.36)) + "px " + fonts.body;
    context.fillStyle = "#8d8577";
    context.fillText(
      events
        .map((event) => event.day + "/" + month + " " + event.name)
        .join("  ·  ")
        .slice(0, 46),
      pad,
      canvas.height - canvas.height * 0.022,
    );
  }

  return canvas;
}

const FRONT_ANGLE = -0.12;
const BACK_ANGLE = FRONT_ANGLE + Math.PI;

type Rig = {
  cardWidth: number;
  cardHeight: number;
  pivotY: number;
  pivotZ: number;
  cameraY: number;
  cameraZ: number;
  lookY: number;
  hint: string;
  frameKind: "WOOD_STAND" | "SPIRAL_A" | "BLOC_BOARD" | "HANGING" | "MINI_PROP" | "FLAT_DESK";
};

const RIGS: Record<string, Rig> = {
  CARD_WOOD: {
    cardWidth: 2.0,
    cardHeight: 3.0,
    pivotY: 1.55,
    pivotZ: 0.12,
    cameraY: 1.15,
    cameraZ: 7.6,
    lookY: 0.15,
    hint: "Kéo ngang để xoay · bấm mũi tên để lật 12 thẻ trên đế gỗ",
    frameKind: "WOOD_STAND",
  },
  DESK_FLIP: {
    cardWidth: 3.0,
    cardHeight: 2.2,
    pivotY: 1.9,
    pivotZ: 0.0,
    cameraY: 0.9,
    cameraZ: 7.8,
    lookY: 0.5,
    hint: "Kéo ngang để xoay · bấm mũi tên để lật từng tờ trên gáy lò xo",
    frameKind: "SPIRAL_A",
  },
  BLOC: {
    cardWidth: 1.9,
    cardHeight: 1.5,
    pivotY: 0.2,
    pivotZ: 0.34,
    cameraY: 1.2,
    cameraZ: 8.6,
    lookY: 0.85,
    hint: "Kéo ngang để xoay · bấm mũi tên để xé từng tờ bloc",
    frameKind: "BLOC_BOARD",
  },
  WALL_POSTER: {
    cardWidth: 2.6,
    cardHeight: 3.9,
    pivotY: 1.75,
    pivotZ: 0.05,
    cameraY: 0.35,
    cameraZ: 10.4,
    lookY: 0.1,
    hint: "Kéo ngang để xoay · bấm mũi tên để lật tờ treo tường",
    frameKind: "HANGING",
  },
  WALL_7SHEET: {
    cardWidth: 2.4,
    cardHeight: 3.4,
    pivotY: 1.55,
    pivotZ: 0.05,
    cameraY: 0.4,
    cameraZ: 9.4,
    lookY: 0.05,
    hint: "Kéo ngang để xoay · bấm mũi tên để lật từng tờ treo",
    frameKind: "HANGING",
  },
  MINI_STAND: {
    cardWidth: 1.5,
    cardHeight: 2.1,
    pivotY: 1.15,
    pivotZ: 0.05,
    cameraY: 0.75,
    cameraZ: 6.0,
    lookY: 0.2,
    hint: "Kéo ngang để xoay · bấm mũi tên để lật thẻ lịch mini",
    frameKind: "MINI_PROP",
  },
  POCKET: {
    cardWidth: 1.2,
    cardHeight: 2.0,
    pivotY: 1.0,
    pivotZ: 0.05,
    cameraY: 0.6,
    cameraZ: 5.4,
    lookY: 0.1,
    hint: "Kéo ngang để xoay · bấm mũi tên để lật tấm lịch bỏ túi",
    frameKind: "FLAT_DESK",
  },
};

function rigOf(productLine: string) {
  return RIGS[productLine] ?? RIGS.CARD_WOOD;
}

function buildFrame(
  group: THREE.Group,
  rig: Rig,
  woodHex: string,
  disposables: THREE.BufferGeometry[],
) {
  const base = new THREE.Group();
  const tinted: THREE.Mesh[] = [];
  const woodMaterial = new THREE.MeshStandardMaterial({ color: new THREE.Color(woodHex), roughness: 0.7 });
  const metalMaterial = new THREE.MeshStandardMaterial({ color: 0x9a9488, roughness: 0.4, metalness: 0.6 });
  const boardMaterial = new THREE.MeshStandardMaterial({ color: 0x6d5c48, roughness: 0.85 });
  const { cardWidth, cardHeight, pivotY, pivotZ } = rig;

  const addBox = (w: number, h: number, d: number, material: THREE.Material, tint = false) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    disposables.push(geo);
    const mesh = new THREE.Mesh(geo, material);
    base.add(mesh);
    if (tint) tinted.push(mesh);
    return mesh;
  };

  if (rig.frameKind === "WOOD_STAND") {
    const foot = addBox(cardWidth + 1.0, 0.34, 1.4, woodMaterial, true);
    foot.position.set(0, pivotY - cardHeight - 0.3, 0);
    const legLeft = addBox(0.22, cardHeight + 0.5, 0.22, woodMaterial, true);
    legLeft.position.set(-(cardWidth / 2 + 0.28), pivotY - cardHeight / 2 - 0.2, -0.35);
    legLeft.rotation.x = 0.16;
    const legRight = addBox(0.22, cardHeight + 0.5, 0.22, woodMaterial, true);
    legRight.position.set(cardWidth / 2 + 0.28, pivotY - cardHeight / 2 - 0.2, -0.35);
    legRight.rotation.x = 0.16;

    const barGeo = new THREE.CylinderGeometry(0.06, 0.06, cardWidth + 0.7, 16);
    disposables.push(barGeo);
    const bar = new THREE.Mesh(barGeo, metalMaterial);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, pivotY, pivotZ);
    base.add(bar);
  }

  if (rig.frameKind === "SPIRAL_A") {
    const backPanel = addBox(cardWidth, cardHeight + 0.2, 0.07, boardMaterial);
    backPanel.position.set(0, pivotY - (cardHeight + 0.2) / 2 + 0.05, -0.55);
    backPanel.rotation.x = -0.34;
    const frontProp = addBox(cardWidth * 0.9, cardHeight * 0.35, 0.06, boardMaterial);
    frontProp.position.set(0, pivotY - cardHeight - 0.25, -0.05);
    frontProp.rotation.x = 1.35;

    const ringGeo = new THREE.TorusGeometry(0.13, 0.028, 8, 20);
    disposables.push(ringGeo);
    const ringCount = Math.max(6, Math.round(cardWidth * 3));
    for (let index = 0; index < ringCount; index += 1) {
      const ring = new THREE.Mesh(ringGeo, metalMaterial);
      const spread = cardWidth - 0.4;
      ring.position.set(-spread / 2 + (spread * index) / (ringCount - 1), pivotY + 0.02, pivotZ - 0.24);
      ring.rotation.y = Math.PI / 2;
      base.add(ring);
    }
  }

  if (rig.frameKind === "BLOC_BOARD") {
    const board = addBox(cardWidth + 0.5, cardHeight * 2.1, 0.09, boardMaterial);
    board.position.set(0, pivotY + cardHeight * 0.62, -0.28);
    board.rotation.x = -0.14;
    const block = addBox(cardWidth + 0.06, cardHeight, 0.42, new THREE.MeshStandardMaterial({ color: 0xe8dfd0, roughness: 0.95 }));
    block.position.set(0, pivotY - cardHeight / 2, pivotZ - 0.22);

    const clipGeo = new THREE.CylinderGeometry(0.05, 0.05, cardWidth + 0.2, 14);
    disposables.push(clipGeo);
    const clip = new THREE.Mesh(clipGeo, metalMaterial);
    clip.rotation.z = Math.PI / 2;
    clip.position.set(0, pivotY + 0.05, pivotZ - 0.05);
    base.add(clip);
  }

  if (rig.frameKind === "HANGING") {
    const railGeo = new THREE.CylinderGeometry(0.055, 0.055, cardWidth + 0.35, 16);
    disposables.push(railGeo);
    const rail = new THREE.Mesh(railGeo, metalMaterial);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, pivotY + 0.08, pivotZ - 0.04);
    base.add(rail);

    const cordGeo = new THREE.CylinderGeometry(0.012, 0.012, 1.5, 8);
    disposables.push(cordGeo);
    const cordMaterial = new THREE.MeshStandardMaterial({ color: 0xb9ac99, roughness: 0.9 });
    const cordLeft = new THREE.Mesh(cordGeo, cordMaterial);
    cordLeft.position.set(-cardWidth / 4, pivotY + 0.78, pivotZ - 0.04);
    cordLeft.rotation.z = 0.42;
    base.add(cordLeft);
    const cordRight = new THREE.Mesh(cordGeo, cordMaterial);
    cordRight.position.set(cardWidth / 4, pivotY + 0.78, pivotZ - 0.04);
    cordRight.rotation.z = -0.42;
    base.add(cordRight);

    const hook = addBox(0.12, 0.12, 0.12, metalMaterial);
    hook.position.set(0, pivotY + 1.46, pivotZ - 0.04);
  }

  if (rig.frameKind === "MINI_PROP") {
    const prop = addBox(cardWidth * 0.72, cardHeight * 0.78, 0.05, boardMaterial);
    prop.position.set(0, pivotY - cardHeight * 0.62, -0.42);
    prop.rotation.x = 0.46;
    const pad = addBox(cardWidth * 1.1, 0.08, 0.9, woodMaterial, true);
    pad.position.set(0, pivotY - cardHeight - 0.06, -0.12);
  }

  if (rig.frameKind === "FLAT_DESK") {
    const pad = addBox(cardWidth * 1.35, 0.09, cardHeight * 0.55, woodMaterial, true);
    pad.position.set(0, pivotY - cardHeight - 0.08, -0.1);
    const prop = addBox(cardWidth * 0.6, cardHeight * 0.5, 0.05, boardMaterial);
    prop.position.set(0, pivotY - cardHeight * 0.75, -0.3);
    prop.rotation.x = 0.6;
  }

  group.add(base);
  return { base, tinted };
}

export function Calendar3DPreview({
  months,
  year,
  accentColor,
  paperColor,
  templateName,
  woodHex,
  highlightMap = {},
  showLunar = true,
  hideBase = false,
  fontFamily = "SANS",
  numeralStyle = "ARABIC",
  accentColor2 = null,
  productLine = "CARD_WOOD",
  scanToken,
}: {
  months: PreviewMonth[];
  year: number;
  accentColor: string;
  paperColor: string;
  templateName: string;
  woodHex: string;
  highlightMap?: Record<number, number[]>;
  showLunar?: boolean;
  hideBase?: boolean;
  fontFamily?: string;
  numeralStyle?: string;
  accentColor2?: string | null;
  productLine?: string;
  scanToken?: string;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const pivotsRef = useRef<THREE.Group[]>([]);
  const facesRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const groupRef = useRef<THREE.Group | null>(null);
  const baseRef = useRef<THREE.Group | null>(null);
  const woodRef = useRef<THREE.Mesh[]>([]);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const dragRef = useRef({ dragging: false, lastX: 0, targetY: 0 });
  const indexRef = useRef(0);
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [sceneVersion, setSceneVersion] = useState(0);

  const rig = rigOf(productLine);
  const monthCount = months.length;
  const paintSignature = useMemo(
    () =>
      JSON.stringify({
        scanToken,
        year,
        accentColor,
        accentColor2,
        paperColor,
        templateName,
        showLunar,
        fontFamily,
        numeralStyle,
        months: months.map((item) => [
          item.month,
          item.imageUrl,
          item.caption,
          item.kind ?? "month",
          item.title ?? "",
          item.images ?? [],
          highlightMap[item.month] ?? [],
        ]),
      }),
    [
      scanToken,
      months,
      year,
      accentColor,
      accentColor2,
      paperColor,
      templateName,
      showLunar,
      fontFamily,
      numeralStyle,
      highlightMap,
    ],
  );

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  const loadImage = useCallback((url: string) => {
    const cached = imageCacheRef.current.get(url);
    if (cached) return Promise.resolve(cached);

    return new Promise<HTMLImageElement | null>((resolve) => {
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => {
        imageCacheRef.current.set(url, image);
        resolve(image);
      };
      image.onerror = () => resolve(null);
      image.src = url;
    });
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || monthCount === 0) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#141017");

    const camera = new THREE.PerspectiveCamera(40, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, rig.cameraY, rig.cameraZ);
    camera.lookAt(0, rig.lookY, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.3);
    keyLight.position.set(3, 6, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xc08a3e, 0.55);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);

    const group = new THREE.Group();
    groupRef.current = group;
    scene.add(group);

    const disposables: Array<THREE.BufferGeometry> = [];

    const { base, tinted } = buildFrame(group, rig, woodHex, disposables);
    baseRef.current = base;
    woodRef.current = tinted;

    const cardGeometry = new THREE.BoxGeometry(rig.cardWidth, rig.cardHeight, 0.02);
    disposables.push(cardGeometry);

    const pivots: THREE.Group[] = [];
    const faces: THREE.MeshStandardMaterial[] = [];
    const paper = new THREE.Color(paperColor);

    for (let position = 0; position < monthCount; position += 1) {
      const pivot = new THREE.Group();
      pivot.position.set(0, rig.pivotY, rig.pivotZ - position * 0.006);

      const faceMaterial = new THREE.MeshStandardMaterial({ color: paper, roughness: 0.82 });
      const backFace = new THREE.MeshStandardMaterial({ color: paper, roughness: 0.9 });
      const side = new THREE.MeshStandardMaterial({ color: paper, roughness: 0.9 });
      const card = new THREE.Mesh(cardGeometry, [side, side, side, side, faceMaterial, backFace]);
      card.position.set(0, -rig.cardHeight / 2, 0);
      pivot.add(card);
      pivot.rotation.x = position < indexRef.current ? BACK_ANGLE : FRONT_ANGLE;
      group.add(pivot);
      pivots.push(pivot);
      faces.push(faceMaterial);
    }

    pivotsRef.current = pivots;
    facesRef.current = faces;

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const current = indexRef.current;
      let moving = false;
      pivots.forEach((pivot, position) => {
        const target = position < current ? BACK_ANGLE : FRONT_ANGLE;
        const delta = target - pivot.rotation.x;
        if (Math.abs(delta) < 0.0015) {
          pivot.rotation.x = target;
        } else {
          pivot.rotation.x += delta * 0.16;
          moving = true;
        }
      });
      if (dragRef.current.dragging) {
        group.rotation.y = dragRef.current.targetY;
      } else {
        const spin = dragRef.current.targetY - group.rotation.y;
        if (Math.abs(spin) < 0.0008) {
          group.rotation.y = dragRef.current.targetY;
        } else {
          group.rotation.y += spin * 0.1;
          moving = true;
        }
      }
      void moving;
      renderer.render(scene, camera);
    };
    animate();
    setReady(true);
    setSceneVersion((value) => value + 1);

    const onResize = () => {
      if (!mount.clientWidth) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener("resize", onResize);

    const onPointerDown = (event: PointerEvent) => {
      dragRef.current.dragging = true;
      dragRef.current.lastX = event.clientX;
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!dragRef.current.dragging) return;
      const delta = event.clientX - dragRef.current.lastX;
      dragRef.current.lastX = event.clientX;
      dragRef.current.targetY += delta * 0.008;
    };
    const onPointerUp = () => {
      dragRef.current.dragging = false;
    };

    const element = renderer.domElement;
    element.style.touchAction = "pan-y";
    element.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      element.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      faces.forEach((material) => {
        if (material.map) material.map.dispose();
        material.dispose();
      });
      facesRef.current = [];
      renderer.dispose();
      disposables.forEach((geo) => geo.dispose());
      if (element.parentNode) element.parentNode.removeChild(element);
    };
  }, [paperColor, monthCount, productLine]);

  useEffect(() => {
    if (baseRef.current) baseRef.current.visible = !hideBase;
  }, [hideBase, sceneVersion]);

  useEffect(() => {
    woodRef.current.forEach((mesh) => {
      (mesh.material as THREE.MeshStandardMaterial).color = new THREE.Color(woodHex);
    });
  }, [woodHex, sceneVersion]);

  useEffect(() => {
    if (facesRef.current.length === 0) return;
    let cancelled = false;

    async function paintAll() {
      for (const data of months) {
        if (cancelled) return;
        const position = months.indexOf(data);
        const faceMaterial = facesRef.current[position];
        if (!faceMaterial) continue;

        if (data.kind === "front" || data.kind === "back") {
          const scanBase = typeof window === "undefined" ? "" : window.location.origin + "/scan/";
          const qrValue = scanBase + (data.title ?? "") + (data.kind === "front" ? "?view=tarot" : "?view=recap");
          const qr = await loadImage(
            "https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=0&data=" + encodeURIComponent(qrValue),
          );
          if (cancelled) return;
          const coverOptions = {
            title: data.caption ?? "",
            year,
            templateName,
            accentColor,
            paperColor,
            fontFamily,
            aspect: rig.cardHeight / rig.cardWidth,
            qr,
            seed: data.title ?? "",
          };
          let canvasCover: HTMLCanvasElement;
          if (data.kind === "front") {
            canvasCover = drawFrontCoverTexture(coverOptions);
          } else {
            const images: (HTMLImageElement | null)[] = [];
            for (const url of data.images ?? []) {
              if (cancelled) return;
              images.push(url ? await loadImage(url) : null);
            }
            canvasCover = drawBackCoverTexture({ ...coverOptions, images });
          }
          const coverTexture = new THREE.CanvasTexture(canvasCover);
          coverTexture.colorSpace = THREE.SRGBColorSpace;
          coverTexture.anisotropy = 8;
          if (faceMaterial.map) faceMaterial.map.dispose();
          faceMaterial.map = coverTexture;
          faceMaterial.color = new THREE.Color("#ffffff");
          faceMaterial.needsUpdate = true;
          continue;
        }

        const image = data.imageUrl ? await loadImage(data.imageUrl) : null;
        if (cancelled) return;

        const monthQr = scanToken
          ? await loadImage(
              "https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=0&data=" +
                encodeURIComponent(window.location.origin + "/scan/" + scanToken + "?m=" + data.month),
            )
          : null;
        if (cancelled) return;

        const canvas = drawCardTexture({
          month: data.month,
          year,
          image,
          caption: data.caption,
          accentColor,
          accentColor2,
          paperColor,
          templateName,
          highlightDays: highlightMap[data.month] ?? [],
          showLunar,
          fontFamily,
          numeralStyle,
          aspect: rig.cardHeight / rig.cardWidth,
          qr: monthQr,
        });

        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 8;
        if (faceMaterial.map) faceMaterial.map.dispose();
        faceMaterial.map = texture;
        faceMaterial.color = new THREE.Color("#ffffff");
        faceMaterial.needsUpdate = true;
      }
    }

    paintAll();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paintSignature, ready, sceneVersion, loadImage]);

  const currentMonth = months[index];

  return (
    <div>
      <div className="border border-dark-line bg-dark">
        <div className="relative">
        <div ref={mountRef} className="h-[360px] w-full cursor-grab active:cursor-grabbing sm:h-[440px]" />

        {!ready && (
          <div className="absolute inset-0 grid place-items-center">
            <Loader2 size={22} className="animate-spin text-white/50" />
          </div>
        )}

        <div className="pointer-events-none absolute left-4 top-4 spec text-white/45">
          {rig.hint}
        </div>

        </div>

        <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-dark px-4 py-3">
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev - 1 + months.length) % months.length)}
            className="grid h-9 w-9 place-items-center border border-white/20 text-white transition-colors hover:bg-white/10"
            aria-label="Tháng trước"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="min-w-0 flex-1 text-center">
            <p className="truncate font-bold text-lg text-white">
              {currentMonth?.kind === "front"
                ? "Bìa trước"
                : currentMonth?.kind === "back"
                  ? "Bìa sau"
                  : currentMonth
                    ? MONTH_LABELS[currentMonth.month - 1]
                    : ""}{" "}
              {year}
            </p>
            <p className="spec text-white/40">
              Thẻ {index + 1} / {months.length}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIndex((prev) => (prev + 1) % months.length)}
            className="grid h-9 w-9 place-items-center border border-white/20 text-white transition-colors hover:bg-white/10"
            aria-label="Tháng sau"
          >
            <ChevronRight size={16} />
          </button>

          <button
            type="button"
            onClick={() => {
              dragRef.current.targetY = 0;
            }}
            className="grid h-9 w-9 place-items-center border border-white/20 text-white transition-colors hover:bg-white/10"
            aria-label="Về góc nhìn ban đầu"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {months.map((month, position) => (
          <button
            key={month.kind === "front" ? "front" : month.kind === "back" ? "back" : month.month}
            type="button"
            onClick={() => setIndex(position)}
            className={cx(
              "h-8 min-w-8 border px-1.5 spec text-[10px] transition-colors",
              position === index ? "border-ink bg-ink text-white" : "border-line text-muted hover:border-ink",
            )}
            title={month.kind === "front" ? "Bìa trước" : month.kind === "back" ? "Bìa sau" : MONTH_LABELS[month.month - 1]}
          >
            {month.kind === "front" ? "Bìa" : month.kind === "back" ? "Bìa" : month.month}
          </button>
        ))}
      </div>
    </div>
  );
}
