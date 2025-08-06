import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        content: resolve(__dirname, "src/content.ts"),
        "hook-injection": resolve(__dirname, "src/injected/hook-injection.ts"),
      },
      output: {
        entryFileNames: "[name].js",
      },
    },
  },
});
