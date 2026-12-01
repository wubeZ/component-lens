// Installs React into each fixture folder in test-apps/. Each folder has its
// own node_modules, so react-dom always loads the React version it ships with.
import { execSync } from "node:child_process";

for (const version of [16, 17, 18, 19]) {
	execSync("npm install --no-audit --no-fund", { cwd: `test-apps/react-${version}`, stdio: "inherit" });
}
