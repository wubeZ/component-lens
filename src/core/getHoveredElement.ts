import { showTooltip } from "./tooltip";

export function setupHoverHandler() {
  document.addEventListener("mousemove", (e) => {
    const el = e.target as HTMLElement;
    console.log("[Component Lens] Hovered element:", el);
    const name = getComponentName(el);
    if (name) {
      showTooltip(name, e.clientX + 12, e.clientY + 12);
    }
  });
}

function getComponentName(el: HTMLElement): string | null {
  const hook = (window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__;
  console.log("[Component Lens] Checking React hook for component name", hook);
  if (!hook) return null;

  console.log("[Component Lens] React hook available");

  // ✅ React 16: use findFiberByHostInstance
  if (typeof hook.findFiberByHostInstance === "function") {
    try {
      const fiber = hook.findFiberByHostInstance(el);
      const name = fiber?.type?.name || fiber?.type?.displayName || null;
      if (name) {
        console.log("[Component Lens] React 16 component:", name);
        return name;
      }
    } catch (e) {
      console.warn("[Component Lens] React 16 fiber lookup failed", e);
    }
  }

  // ✅ React 17: use findFiberByHostInstance
  for (const renderer of hook.renderers?.values?.() || []) {
    if (typeof renderer.findFiberByHostInstance === "function") {
      const fiber = renderer.findFiberByHostInstance(el);
      const name = fiber?.type?.name || fiber?.type?.displayName || null;
      if (name) {
        console.log("[Component Lens] React 17 component:", name);
        return name;
      }
    }
  }

  // ✅ React 18+: use fiberRoots and walk tree
  const roots = hook.fiberRoots;
  if (!roots) return null;
  console.log("[Component Lens] React 18+ roots found:", roots);

  for (const root of roots.values()) {
    const fiber = findFiberForNode(root.current, el);
    const name = fiber?.type?.name || fiber?.type?.displayName || null;
    if (name) {
      console.log("[Component Lens] React 18 component:", name);
      return name;
    }
  }

  return null;
}

function findFiberForNode(rootFiber: any, node: HTMLElement): any | null {
  const visited = new Set();
  const stack = [rootFiber];

  while (stack.length > 0) {
    const fiber = stack.pop();
    if (!fiber || visited.has(fiber)) continue;
    visited.add(fiber);

    if (fiber.stateNode === node) return fiber;

    if (fiber.child) stack.push(fiber.child);
    if (fiber.sibling) stack.push(fiber.sibling);
  }

  return null;
}
