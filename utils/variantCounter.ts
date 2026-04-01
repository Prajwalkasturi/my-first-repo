// utils/variantCounter.ts
import * as fs from "fs";
import * as path from "path";

const COUNTER_FILE = path.resolve(__dirname, "../.variant-index.json");

export function getNextVariantIndex(total: number): number {
  let index = 0;
  try {
    const data = JSON.parse(fs.readFileSync(COUNTER_FILE, "utf-8"));
    index = (data.index + 1) % total; // advance and wrap
  } catch {
    index = 0; // first run
  }
  fs.writeFileSync(COUNTER_FILE, JSON.stringify({ index }));
  return index;
}