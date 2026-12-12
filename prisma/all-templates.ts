import type { SeedTemplate } from "./templates";
import { SEED_TEMPLATES } from "./templates";
import { BATCH_A } from "./batch-a";
import { BATCH_B } from "./batch-b";
import { BATCH_C } from "./batch-c";
import { BATCH_D } from "./batch-d";
import { BATCH_E } from "./batch-e";
import { BATCH_F } from "./batch-f";
import { BATCH_G } from "./batch-g";
import { BATCH_H } from "./batch-h";
import { BATCH_I } from "./batch-i";
import { BATCH_J } from "./batch-j";

const LINE_ORDER = ["CARD_WOOD", "DESK_FLIP", "BLOC", "WALL_POSTER", "WALL_7SHEET", "MINI_STAND", "POCKET"];

const merged: SeedTemplate[] = [
  ...SEED_TEMPLATES,
  ...BATCH_A,
  ...BATCH_B,
  ...BATCH_C,
  ...BATCH_D,
  ...BATCH_E,
  ...BATCH_F,
  ...BATCH_G,
  ...BATCH_H,
  ...BATCH_I,
  ...BATCH_J,
];

export const ALL_TEMPLATES: SeedTemplate[] = merged
  .map((template, index) => ({ template, index }))
  .sort((a, b) => {
    const lineDiff = LINE_ORDER.indexOf(a.template.productLine) - LINE_ORDER.indexOf(b.template.productLine);
    if (lineDiff !== 0) return lineDiff;
    return a.index - b.index;
  })
  .map((item) => item.template);
