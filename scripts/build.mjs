// Builds the extension into dist/. Chrome runs each injected file as a classic
// script, so every entry is bundled on its own as an IIFE with no imports.
import { build } from "vite";

const entries = {
	background: "src/background.ts",
	inspector: "src/inspector/index.ts",
};

let first = true;
for (const [name, entry] of Object.entries(entries)) {
	await build({
		configFile: false,
		logLevel: "warn",
		publicDir: "public",
		build: {
			outDir: "dist",
			emptyOutDir: first,
			copyPublicDir: first,
			target: "chrome111",
			lib: { entry, formats: ["iife"], name: `componentLens_${name}`, fileName: () => `${name}.js` },
		},
	});
	first = false;
}
console.log("Built dist/ with", Object.keys(entries).map((n) => `${n}.js`).join(", "));
