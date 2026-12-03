// Records docs/demo.gif and writes the Chrome Web Store images to
// store-assets/. It runs dist/inspector.js on a demo shop page, the same file
// the toolbar click injects. Needs ffmpeg on PATH. Run `npm run build` first.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { build } from "vite";

const ORIGIN = "https://demo.test";

await build({
	configFile: false,
	logLevel: "warn",
	root: "test-apps/react-19",
	define: { "process.env.NODE_ENV": JSON.stringify("development") },
	build: {
		outDir: "dist",
		emptyOutDir: false,
		minify: false,
		lib: { entry: "demo.js", formats: ["iife"], name: "demoApp", fileName: () => "demo.js" },
	},
});

const PAGE_CSS = `
	body { margin: 0; font: 15px/1.5 system-ui, sans-serif; background: #f8fafc; color: #0f172a; }
	.page { padding: 56px 32px 32px; max-width: 1100px; margin: 0 auto; }
	header { display: flex; align-items: center; gap: 24px; margin-bottom: 32px; }
	.logo { font-size: 22px; }
	.search { flex: 1; max-width: 320px; padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font: inherit; }
	.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
	.card { background: white; border-radius: 12px; padding: 16px; box-shadow: 0 1px 3px rgb(0 0 0 / 0.1); }
	.thumb { height: 110px; border-radius: 8px; }
	h3 { margin: 12px 0 8px; font-size: 16px; }
	.row { display: flex; justify-content: space-between; align-items: center; }
	.price { font-weight: 600; }
	.add { padding: 6px 12px; border: 0; border-radius: 6px; background: #0f172a; color: white; font: inherit; }
`;

async function openDemo(context) {
	const page = await context.newPage();
	await page.route(`${ORIGIN}/**`, (route) =>
		new URL(route.request().url()).pathname === "/demo.js"
			? route.fulfill({ contentType: "text/javascript", body: readFileSync("test-apps/react-19/dist/demo.js") })
			: route.fulfill({
					contentType: "text/html",
					body: `<!doctype html><html><head><style>${PAGE_CSS}</style></head><body><div id="root"></div><script src="/demo.js"></script></body></html>`,
				}),
	);
	await page.goto(`${ORIGIN}/`);
	await page.locator(".card").first().waitFor();
	return page;
}

async function glide(page, selector, pause) {
	const box = await page.locator(selector).first().boundingBox();
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 18 });
	await page.waitForTimeout(pause);
}

const browser = await chromium.launch();
mkdirSync("docs", { recursive: true });
mkdirSync("store-assets", { recursive: true });

// 1. The README GIF.
const videoDir = mkdtempSync(join(tmpdir(), "component-lens-demo-"));
const recording = await browser.newContext({
	viewport: { width: 800, height: 420 },
	recordVideo: { dir: videoDir, size: { width: 800, height: 420 } },
});
await recording.grantPermissions(["clipboard-read", "clipboard-write"], { origin: ORIGIN });
const page = await openDemo(recording);
await page.mouse.move(400, 10);
await page.waitForTimeout(600);
await page.addScriptTag({ path: "dist/inspector.js" });
await glide(page, ".logo", 1100);
await glide(page, ".search", 1100);
await glide(page, '[data-demo="lamp"] h3', 1100);
await glide(page, '[data-demo="chair"] .price', 1100);
await glide(page, '[data-demo="chair"] .add', 700);
await page.mouse.down();
await page.mouse.up();
await page.waitForTimeout(1200);
await glide(page, '[data-demo="mug"] .thumb', 1400);
await recording.close();

const video = join(videoDir, readdirSync(videoDir).find((f) => f.endsWith(".webm")));
execFileSync("ffmpeg", [
	"-y", "-loglevel", "error", "-ss", "0.8", "-i", video,
	"-vf", "fps=12,scale=800:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4",
	"docs/demo.gif",
]);

// 2. Store screenshots at 1280x800: an 800x500 page at 1.6x pixel density,
// so the page fills the image.
const shots = await browser.newContext({ viewport: { width: 800, height: 500 }, deviceScaleFactor: 1.6 });
const shotPage = await openDemo(shots);
await shotPage.addScriptTag({ path: "dist/inspector.js" });
const screenshots = [
	["screenshot-1-card.png", '[data-demo="lamp"] h3'],
	["screenshot-2-button.png", '[data-demo="chair"] .add'],
	["screenshot-3-search.png", ".search"],
];
for (const [file, selector] of screenshots) {
	await glide(shotPage, selector, 300);
	await shotPage.screenshot({ path: `store-assets/${file}` });
}
await shots.close();

// 3. Promo tile (440x280) and social preview (1280x640) from the icon.
const icon = readFileSync("public/icons/icon-128.png").toString("base64");
async function card(file, width, height, scale) {
	const ctx = await browser.newContext({ viewport: { width, height } });
	const p = await ctx.newPage();
	await p.setContent(`<!doctype html><html><body style="margin:0;width:${width}px;height:${height}px;display:flex;align-items:center;justify-content:center;gap:${24 * scale}px;background:#0f172a;color:#f8fafc;font-family:system-ui,sans-serif">
		<img src="data:image/png;base64,${icon}" width="${96 * scale}" height="${96 * scale}">
		<div><div style="font-size:${34 * scale}px;font-weight:700">Component Lens</div>
		<div style="font-size:${15 * scale}px;color:#94a3b8;margin-top:${6 * scale}px">See which React component rendered any element</div>
		<div style="font:500 ${13 * scale}px ui-monospace,Menlo,monospace;color:#22d3ee;margin-top:${12 * scale}px">App › ProductCard › PriceTag</div></div>
	</body></html>`);
	await p.screenshot({ path: `store-assets/${file}` });
	await ctx.close();
}
await card("promo-tile-440x280.png", 440, 280, 0.75);
await card("social-preview-1280x640.png", 1280, 640, 2);

await browser.close();
console.log("Wrote docs/demo.gif and store-assets/");
