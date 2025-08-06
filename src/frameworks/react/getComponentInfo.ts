export function getComponentName(el: HTMLElement): string | null {
  const hook = (window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__;
  if (!hook) {
    console.warn("[Component Lens] React hook NOT available");
    return null;
  }

  const renderers = [...hook.renderers.values()];
  console.log("[Component Lens] Found renderers:", renderers);

  for (const renderer of renderers) {
    if (typeof renderer.findFiberByHostInstance === "function") {
      try {
        const fiber = renderer.findFiberByHostInstance(el);
        console.log("[Component Lens] Found fiber:", fiber);
        return fiber?.type?.name || "Anonymous";
      } catch (e) {
        console.warn("[Component Lens] Fiber lookup failed", e);
      }
    } else {
      console.warn("[Component Lens] Renderer missing findFiberByHostInstance");
    }
  }

  return null;
}
