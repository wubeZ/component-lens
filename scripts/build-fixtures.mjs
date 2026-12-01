// Bundles each React fixture app in test-apps/ into one script that the
// end-to-end tests load. React 19 also gets a minified production build, for
// the minified-name check.
import { build } from "vite";

const builds = [
	...[16, 17, 18, 19].map((version) => ({ version, mode: "development", file: "app.js" })),
	{ version: 19, mode: "production", file: "app.prod.js" },
];

for (const { version, mode, file } of builds) {
	await build({
		configFile: false,
		logLevel: "warn",
		mode,
		root: `test-apps/react-${version}`,
		define: { "process.env.NODE_ENV": JSON.stringify(mode) },
		build: {
			outDir: "dist",
			emptyOutDir: false,
			minify: mode === "production",
			lib: { entry: "main.js", formats: ["iife"], name: "fixtureApp", fileName: () => file },
		},
	});
}
console.log("Built", builds.length, "fixture bundles");
