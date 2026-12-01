// Reads React's internal fiber tree from DOM nodes. React stores the fiber on
// each DOM node it renders, under a key with a random suffix. These fields are
// private to React and untyped, so this file treats them as `unknown` and
// checks every field it reads. The tests in tests/unit pin the behavior for
// each supported React major version.

const FIBER_KEY_PREFIXES = [
	"__reactFiber$", // React 17 and later
	"__reactInternalInstance$", // React 16
];

const MAX_PARENTS = 3;

export interface ComponentInfo {
	/** Name of the nearest component that rendered the node. */
	name: string;
	/** Names of the enclosing components, nearest first, at most three. */
	parents: string[];
	/** The component's first DOM element, used for the outline. */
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
}

export function describeComponent(node: Node): ComponentInfo | null {
	const component = nearestComponent(findHostFiber(node));
	if (!component) return null;

	const element = firstElement(component) ?? closestElement(node);
	if (!element) return null;

	const name = componentName(component);
	const parents: string[] = [];
	let fiber = nearestComponent(toFiber(component.return));
	while (fiber && parents.length < MAX_PARENTS) {
		const parentName = componentName(fiber);
		// React.memo with a custom compare function creates a wrapper fiber
		// and an inner fiber with the same name. Show the name once.
		const previous = parents.at(-1) ?? name;
		if (parentName !== previous) parents.push(parentName);
		fiber = nearestComponent(toFiber(fiber.return));
	}

	return { name, parents, element };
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
	};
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
