import { setupHoverHandler } from "./core/getHoveredElement";

function injectInlineScript(fileName: string) {
  const script = document.createElement("script");
  console.log("[Component Lens] Injecting script:", fileName);
  script.src = chrome.runtime.getURL(fileName);
  script.type = "module";
  script.onload = () => {
    console.log("[Component Lens] Script injected successfully:", fileName);
    script.remove();
  };
  script.onerror = (e) => {
    console.error("[Component Lens] Failed to inject", e);
  };
  (document.head || document.documentElement).appendChild(script);
}


injectInlineScript("hook-injection.js");

setupHoverHandler();
