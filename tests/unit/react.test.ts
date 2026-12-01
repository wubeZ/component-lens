// Renders the shared fixture tree with each supported React version and checks
// what describeComponent reports for nodes inside it. The expected names come
// from the component tree in test-apps/shared/app.js.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { describeComponent } from "../../src/inspector/react";
// @ts-expect-error The fixture is plain JavaScript with no type declarations.
import { createApp } from "../../test-apps/shared/app.js";

const VERSIONS = [16, 17, 18, 19] as const;

/** Loads modules from test-apps/react-N, so each version uses its own React. */
function requireFrom(version: number) {
	return createRequire(resolve(`test-apps/react-${version}/package.json`));
}

function renderFixture(version: (typeof VERSIONS)[number], container: HTMLElement) {
	const load = requireFrom(version);
	const React = load("react");
	const ReactDOM = load("react-dom");
	const app = React.createElement(createApp(React), { onNavigate: () => {} });
	if (version < 18) {
		ReactDOM.render(app, container);
		return () => ReactDOM.unmountComponentAtNode(container);
	}
	const root = load("react-dom/client").createRoot(container);
	ReactDOM.flushSync(() => root.render(app));
	return () => root.unmount();
}

function byTestId(id: string): Element {
	const element = document.querySelector(`[data-testid="${id}"]`);
	if (!element) throw new Error(`No element with data-testid="${id}"`);
	return element;
}

for (const version of VERSIONS) {
	describe(`React ${version}`, () => {
		let container: HTMLElement;
		let unmount: () => void;

		beforeEach(() => {
			container = document.createElement("div");
			document.body.append(container);
			unmount = renderFixture(version, container);
		});

		afterEach(() => {
			unmount();
			container.remove();
		});

		it("reports the rendered React version", () => {
			const load = requireFrom(version);
			expect(load("react").version.split(".")[0]).toBe(String(version));
		});

		it("names the component that rendered the node and up to three owners", () => {
			expect(describeComponent(byTestId("nav-label"))).toEqual({
				name: "NavItem",
				parents: ["Sidebar", "Layout", "App"],
				element: byTestId("nav-item"),
			});
		});

		it("names a component from a text node inside it", () => {
			const text = byTestId("nav-label").firstChild!;
			expect(describeComponent(text)?.name).toBe("NavItem");
		});

		it("lists the components that created the element, not the wrappers around it", () => {
			// App writes <ClassCard /> and passes it to Layout as children.
			const info = describeComponent(byTestId("class-text"));
			expect(info?.name).toBe("ClassCard");
			expect(info?.parents).toEqual(["App"]);
		});

		it("outlines the outermost element the component created", () => {
			expect(describeComponent(byTestId("class-text"))?.element.tagName).toBe("SECTION");
		});

		it("names a memo component by its inner function", () => {
			expect(describeComponent(byTestId("memo-badge"))?.name).toBe("Badge");
		});

		it("names a forwardRef component by its render function", () => {
			expect(describeComponent(byTestId("forward-ref-input"))?.name).toBe("FancyInput");
		});

		it("prefers displayName over the function name", () => {
			expect(describeComponent(byTestId("display-named"))?.name).toBe("DisplayNamed");
		});

		it("calls a component with no name Anonymous", () => {
			expect(describeComponent(byTestId("anonymous"))?.name).toBe("Anonymous");
		});

		it("returns null for a node that React did not render", () => {
			const outside = document.createElement("p");
			document.body.append(outside);
			expect(describeComponent(outside)).toBeNull();
			outside.remove();
		});
	});
}
