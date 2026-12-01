// Reads React's internal fiber tree from DOM nodes. React stores the fiber on
// each DOM node it renders, under a key with a random suffix. These fields are
// private to React and untyped, so this file treats them as `unknown` and
// checks every field it reads. The tests in tests/unit pin the behavior for
// each supported React major version.
//
// Dev builds record an owner for every element: the component whose code
// created it. The owner chain answers "which code rendered this", and it skips
// wrappers such as router and error boundary components that only pass
// children through. In React 19 the chain also includes server components,
// which never run in the browser and so have no fiber of their own.
// Production builds record no owners, so this file falls back to the chain of
// enclosing components.

const FIBER_KEY_PREFIXES = [
	"__reactFiber$", // React 17 and later
	"__reactInternalInstance$", // React 16
];

const MAX_PARENTS = 3;

export interface ComponentInfo {
	/** Name of the component that rendered the node. */
	name: string;
	/** The components that rendered that one, nearest first, at most three. */
	parents: string[];
	/** The component's outermost DOM element around the node, for the outline. */
	element: Element;
}

/** The fiber fields this file reads. Each one is still unchecked data. */
interface Fiber {
	type: unknown;
	elementType: unknown;
	stateNode: unknown;
	return: unknown;
	child: unknown;
	sibling: unknown;
	/** A fiber, or in React 19 a server component entry. Dev builds only. */
	debugOwner: unknown;
}

/** An owner is a client component's fiber or a React 19 server component entry. */
type Owner =
	| { kind: "fiber"; fiber: Fiber; raw: object }
	| { kind: "server"; name: string; owner: unknown; raw: object };

export function describeComponent(node: Node): ComponentInfo | null {
	// Start from an element. Text nodes have fibers too, but older React
	// versions don't record their owner.
	const start = closestElement(node);
	const host = start && findHostFiber(start);
	if (!start || !host) return null;
	return describeByOwner(host, start) ?? describeByParent(host, start);
}

function describeByOwner(host: Fiber, node: Node): ComponentInfo | null {
	const owner = toOwner(host.debugOwner);
	if (!owner) return null;

	const element = outermostElementOwnedBy(host, owner.raw) ?? closestElement(node);
	if (!element) return null;

	const name = ownerName(owner);
	const parents = collectNames(name, nextOwner(owner), (o) => ({
		name: ownerName(o),
		next: nextOwner(o),
	}));
	return { name, parents, element };
}

function describeByParent(host: Fiber, node: Node): ComponentInfo | null {
	const component = nearestComponent(host);
	if (!component) return null;

	const element = firstElement(component) ?? closestElement(node);
	if (!element) return null;

	const name = componentName(component);
	const parents = collectNames(name, nearestComponent(toFiber(component.return)), (f) => ({
		name: componentName(f),
		next: nearestComponent(toFiber(f.return)),
	}));
	return { name, parents, element };
}

/** Follows a chain of components and returns up to three names after `first`. */
function collectNames<T>(
	first: string,
	start: T | null,
	step: (item: T) => { name: string; next: T | null },
): string[] {
	const names: string[] = [];
	for (let item = start; item && names.length < MAX_PARENTS; ) {
		const { name, next } = step(item);
		// React.memo with a custom compare function creates a wrapper fiber
		// and an inner fiber with the same name. Show the name once.
		if (name !== (names.at(-1) ?? first)) names.push(name);
		item = next;
	}
	return names;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}

function toFiber(value: unknown): Fiber | null {
	if (!isRecord(value) || !("type" in value) || !("return" in value)) return null;
	return {
		type: value.type,
		elementType: value.elementType,
		stateNode: value.stateNode,
		return: value.return,
		child: value.child,
		sibling: value.sibling,
		debugOwner: value._debugOwner,
	};
}

function toOwner(value: unknown): Owner | null {
	if (!isRecord(value)) return null;
	const fiber = toFiber(value);
	if (fiber) return { kind: "fiber", fiber, raw: value };
	// React 19 server component entry: { name, env, owner, ... }
	if (typeof value.name === "string") {
		return { kind: "server", name: value.name, owner: value.owner, raw: value };
	}
	return null;
}

function ownerName(owner: Owner): string {
	switch (owner.kind) {
		case "fiber":
			return componentName(owner.fiber);
		case "server":
			return owner.name || "Anonymous";
		default: {
			const _exhaustive: never = owner;
			return _exhaustive;
		}
	}
}

function nextOwner(owner: Owner): Owner | null {
	switch (owner.kind) {
		case "fiber":
			return toOwner(owner.fiber.debugOwner);
		case "server":
			return toOwner(owner.owner);
		default: {
			const _exhaustive: never = owner;
			return _exhaustive;
		}
	}
}

/**
 * Walks up from the hovered DOM node through the DOM elements that the same
 * owner created, and returns the outermost one.
 */
function outermostElementOwnedBy(host: Fiber, owner: object): Element | null {
	let result: Element | null = null;
	for (let fiber: Fiber | null = host; fiber; fiber = toFiber(fiber.return)) {
		if (!(fiber.stateNode instanceof Element)) continue;
		if (fiber.debugOwner !== owner) break;
		result = fiber.stateNode;
	}
	return result;
}

/** Finds the fiber of the node, or of its nearest ancestor that React rendered. */
function findHostFiber(node: Node): Fiber | null {
	for (let current: Node | null = node; current; current = current.parentNode) {
		const fiber = readFiber(current);
		if (fiber) return fiber;
	}
	return null;
}

function readFiber(node: Node): Fiber | null {
	const key = Object.keys(node).find((k) =>
		FIBER_KEY_PREFIXES.some((prefix) => k.startsWith(prefix)),
	);
	return key ? toFiber(Reflect.get(node, key)) : null;
}

function nearestComponent(fiber: Fiber | null): Fiber | null {
	for (let current = fiber; current; current = toFiber(current.return)) {
		if (isComponentType(current.type)) return current;
	}
	return null;
}

/**
 * True for function and class components, and for the objects that
 * React.forwardRef and React.memo return. Host elements have a string type,
 * and context providers and fragments have other objects or symbols.
 */
function isComponentType(type: unknown): boolean {
	if (typeof type === "function") return true;
	if (!isRecord(type)) return false;
	return typeof type.render === "function" || isComponentType(type.type);
}

function componentName(fiber: Fiber): string {
	// For a memo component, elementType is the memo object and can carry a
	// displayName that the inner function lacks.
	return typeName(fiber.elementType) || typeName(fiber.type) || "Anonymous";
}

function typeName(type: unknown): string {
	if (typeof type === "function") {
		return stringField(type, "displayName") || type.name;
	}
	if (!isRecord(type)) return "";
	return (
		stringField(type, "displayName") ||
		(typeof type.render === "function" ? typeName(type.render) : "") ||
		typeName(type.type)
	);
}

function stringField(target: object, key: string): string {
	const value: unknown = Reflect.get(target, key);
	return typeof value === "string" ? value : "";
}

/** Depth-first search for the first DOM element the component rendered. */
function firstElement(component: Fiber): Element | null {
	const stack: Fiber[] = [];
	const child = toFiber(component.child);
	if (child) stack.push(child);
	for (let current = stack.pop(); current; current = stack.pop()) {
		if (current.stateNode instanceof Element) return current.stateNode;
		const sibling = toFiber(current.sibling);
		if (sibling) stack.push(sibling);
		const firstChild = toFiber(current.child);
		if (firstChild) stack.push(firstChild);
	}
	return null;
}

function closestElement(node: Node): Element | null {
	return node instanceof Element ? node : node.parentElement;
}
