import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
	testDir: "tests/e2e",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	reporter: process.env.CI ? "github" : "list",
	use: {
		...devices["Desktop Chrome"],
		// Kept in test-results/, which CI uploads when a test fails.
		trace: "retain-on-failure",
		screenshot: "only-on-failure",
	},
});
