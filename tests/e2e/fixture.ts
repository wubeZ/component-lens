import { readFileSync } from "node:fs";
import { test as base, expect, type Page } from "@playwright/test";

export const ORIGIN = "https://fixture.test";
const INSPECTOR = "dist/inspector.js";

/**
 * Serves a fixture app on an https origin, so the page is a secure context
 * and the async clipboard API works, as it does on a real dev server.
 */
export async function openFixture(page: Page, version: number, bundle = "app.js") {
	await page.route(`${ORIGIN}/**`, (route) => {
		const path = new URL(route.request().url()).pathname;
		if (path === "/app.js") {
			return route.fulfill({
				contentType: "text/javascript",
				body: readFileSync(`test-apps/react-${version}/dist/${bundle}`),
			});
		}
		return route.fulfill({
			contentType: "text/html",
			body: `<!doctype html><html><body><div id="root"></div><script src="/app.js"></script></body></html>`,
		});
	});
	await page.goto(`${ORIGIN}/`);
	await expect(page.getByTestId("nav-item")).toBeVisible();
}

/** Runs dist/inspector.js in the page, the same way the toolbar click does. */
export async function toggleInspector(page: Page) {
	await page.addScriptTag({ path: INSPECTOR });
}

export const test = base;
export { expect };
