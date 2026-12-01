import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
	testDir: "tests/e2e",
	fullyParallel: true,
	reporter: process.env.CI ? "github" : "list",
	use: { ...devices["Desktop Chrome"] },
});
