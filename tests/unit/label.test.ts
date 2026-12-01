import { describe, expect, it } from "vitest";
import { formatLabel } from "../../src/inspector/label";

describe("formatLabel", () => {
	it("lists the outermost parent first and the component last", () => {
		expect(formatLabel({ name: "NavItem", parents: ["Sidebar", "Layout", "App"] })).toBe(
			"App › Layout › Sidebar › NavItem",
		);
	});

	it("shows only the name when there are no parents", () => {
		expect(formatLabel({ name: "App", parents: [] })).toBe("App");
	});

	it("adds the minified notice when the name has one or two characters", () => {
		expect(formatLabel({ name: "Xe", parents: ["t"] })).toBe("t › Xe (minified, use a dev build)");
	});

	it("does not add the notice for a three-character name", () => {
		expect(formatLabel({ name: "Nav", parents: [] })).toBe("Nav");
	});
});
