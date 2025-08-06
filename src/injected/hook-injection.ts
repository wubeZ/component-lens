console.log("[Component Lens] ✅ hook-injection.js is running");

(() => {
  const hook = (window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__;
  if (!hook) {
    console.warn("[Component Lens] No React hook found");
    return;
  }

  const fiberRoots = new Map();

  const original = hook.onCommitFiberRoot;
  hook.onCommitFiberRoot = function (id: any, root: any, ...rest: any[]) {
    fiberRoots.set(id, root);
    hook.fiberRoots = fiberRoots;
    if (typeof original === "function") {
      original.call(this, id, root, ...rest);
    }
  };
})();
