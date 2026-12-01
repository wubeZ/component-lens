// Loads the built extension into Chromium and checks that Chrome accepts the
// manifest and starts the service worker. Playwright can't click the toolbar
// icon, so inspector.spec.ts covers what happens after the click.
import { resolve } from "node:path";
import { chromium, expect, test } from "@playwright/test";

test("Chrome loads the built extension", async () => {
	const dist = resolve("dist");
	const context = await chromium.launchPersistentContext("", {
		channel: "chromium",
		args: [`--disable-extensions-except=${dist}`, `--load-extension=${dist}`],
	});
	try {
		const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker"));
		expect(worker.url()).toMatch(/^chrome-extension:\/\/[a-p]{32}\/background\.js$/);
		const manifest = await worker.evaluate(() => chrome.runtime.getManifest());
		expect(manifest.permissions).toEqual(["activeTab", "scripting"]);
		expect(manifest.host_permissions).toBeUndefined();
		expect(manifest.content_scripts).toBeUndefined();
	} finally {
		await context.close();
	}
});
