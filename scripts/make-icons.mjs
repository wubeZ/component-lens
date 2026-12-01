// Renders public/icons/icon.svg to PNGs at the sizes Chrome uses.
// Run with: node scripts/make-icons.mjs
// The SVG hides its inner brackets below 20px through a media query,
// so the viewport has to match each output size.
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const iconsDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "icons");
const sizes = [16, 32, 48, 128];

const svg = await readFile(join(iconsDir, "icon.svg"), "utf8");
const browser = await chromium.launch();
try {
  for (const size of sizes) {
    const page = await browser.newPage({
      viewport: { width: size, height: size },
      deviceScaleFactor: 1,
    });
    const sized = svg.replace(/width="128" height="128"/, `width="${size}" height="${size}"`);
    await page.setContent(
      `<!doctype html><html><head><style>html,body{margin:0;background:transparent}svg{display:block}</style></head><body>${sized}</body></html>`,
    );
    const out = join(iconsDir, `icon-${size}.png`);
    await page.screenshot({ path: out, omitBackground: true });
    await page.close();
    console.log(`wrote ${out}`);
  }
} finally {
  await browser.close();
}
