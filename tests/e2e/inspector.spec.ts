import { expect, openFixture, ORIGIN, test, toggleInspector } from "./fixture";

const label = (page: import("@playwright/test").Page) => page.locator("[data-component-lens-label]");
const outline = (page: import("@playwright/test").Page) => page.locator("component-lens-overlay .outline");

for (const version of [16, 17, 18, 19]) {
	test.describe(`React ${version}`, () => {
		test.beforeEach(async ({ page, context }) => {
			await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: ORIGIN });
			await openFixture(page, version);
		});

		test("does nothing until inspect mode is turned on", async ({ page }) => {
			await page.getByTestId("nav-label").hover();
			expect(await page.evaluate(() => window.__componentLens)).toBeUndefined();
			await expect(page.locator("component-lens-overlay")).toHaveCount(0);
		});

		test("shows the component path and outlines the component", async ({ page }) => {
			await toggleInspector(page);
			await page.getByTestId("nav-label").hover();

			await expect(label(page)).toHaveText("App › Layout › Sidebar › NavItem");
			const outlineBox = await outline(page).boundingBox();
			const buttonBox = await page.getByTestId("nav-item").boundingBox();
			expect(outlineBox).toEqual(buttonBox);
		});

		test("updates the label when the pointer moves to another component", async ({ page }) => {
			await toggleInspector(page);
			await page.getByTestId("nav-label").hover();
			await expect(label(page)).toHaveText("App › Layout › Sidebar › NavItem");

			await page.getByTestId("forward-ref-input").hover();
			await expect(label(page)).toHaveText("App › FancyInput");
		});

		test("copies the name on click without running the page's click handler", async ({ page }) => {
			await toggleInspector(page);
			await page.getByTestId("nav-label").hover();
			await page.getByTestId("nav-label").click();

			await expect(label(page)).toHaveText("Copied");
			expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("NavItem");
			expect(await page.evaluate(() => (window as unknown as { navigations: number }).navigations)).toBe(0);
		});

		test("Esc turns inspect mode off and gives clicks back to the page", async ({ page }) => {
			await toggleInspector(page);
			await page.getByTestId("nav-label").hover();
			await page.keyboard.press("Escape");

			await expect(page.locator("component-lens-overlay")).toHaveCount(0);
			await page.getByTestId("nav-item").click();
			expect(await page.evaluate(() => (window as unknown as { navigations: number }).navigations)).toBe(1);
		});

		test("a second toolbar click turns inspect mode off, and a third turns it on", async ({ page }) => {
			await toggleInspector(page);
			await toggleInspector(page);
			await page.getByTestId("nav-label").hover();
			await expect(page.locator("component-lens-overlay")).toHaveCount(0);

			await toggleInspector(page);
			await page.getByTestId("memo-badge").hover();
			await expect(label(page)).toHaveText("App › Badge");
		});
	});
}

test("explains minified names on a production build", async ({ page }) => {
	await openFixture(page, 19, "app.prod.js");
	await toggleInspector(page);
	await page.getByTestId("nav-label").hover();
	// Production builds record no owners, so the path falls back to the
	// enclosing components: NavItem, Sidebar, Layout, and App, all minified.
	await expect(label(page)).toHaveText(/^(\S+ › ){3}\S+ \(minified, use a dev build\)$/);
});

test("keeps its look when page CSS restyles every element", async ({ page }) => {
	await openFixture(page, 19);
	await page.addStyleTag({
		content: "* { color: red !important; font-size: 40px !important; border: 5px dashed red !important; }",
	});
	await toggleInspector(page);
	await page.getByTestId("nav-label").hover();

	const style = await label(page).evaluate((el) => {
		const s = getComputedStyle(el);
		return { fontSize: s.fontSize, color: s.color, border: s.borderTopWidth };
	});
	expect(style).toEqual({ fontSize: "12px", color: "rgb(248, 250, 252)", border: "0px" });
});
