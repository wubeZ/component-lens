// Entry point that the background script injects into the page's main world.
// Chrome runs this file again on every toolbar click. The first run installs
// the inspector on `window.__componentLens`; every run toggles it.

import { formatLabel } from "./label";
import { createOverlay, type Overlay } from "./overlay";
import { describeComponent, type ComponentInfo } from "./react";

const COPIED_MS = 1000;

interface Inspector {
	readonly active: boolean;
	toggle(): void;
}

declare global {
	interface Window {
		__componentLens?: Inspector;
	}
}

function createInspector(): Inspector {
	let overlay: Overlay | null = null;
	let current: ComponentInfo | null = null;
	let hovered: Node | null = null;
	let frame = 0;
	let copiedUntil = 0;

	function render() {
		frame = 0;
		if (!overlay) return;
		current = hovered ? describeComponent(hovered) : null;
		if (!current) {
			overlay.hide();
			return;
		}
		const text = Date.now() < copiedUntil ? "Copied" : formatLabel(current);
		overlay.show(current.element, text);
	}

	function scheduleRender() {
		if (!frame) frame = requestAnimationFrame(render);
	}

	function onPointerMove(event: PointerEvent) {
		const target = event.composedPath()[0];
		if (target instanceof Node && target !== hovered) {
			hovered = target;
			scheduleRender();
		}
	}

	/** Keeps clicks and presses from reaching the page while inspecting. */
	function swallow(event: Event) {
		event.preventDefault();
		event.stopImmediatePropagation();
	}

	function onClick(event: MouseEvent) {
		swallow(event);
		if (!current) return;
		void copyText(current.name);
		copiedUntil = Date.now() + COPIED_MS;
		render();
		setTimeout(scheduleRender, COPIED_MS);
	}

	function onKeyDown(event: KeyboardEvent) {
		if (event.key === "Escape") {
			swallow(event);
			disable();
		}
	}

	let listeners: AbortController | null = null;

	function enable() {
		overlay = createOverlay();
		listeners = new AbortController();
		const options = { capture: true, signal: listeners.signal };
		window.addEventListener("pointermove", onPointerMove, options);
		for (const type of ["pointerdown", "pointerup", "mousedown", "mouseup"]) {
			window.addEventListener(type, swallow, options);
		}
		window.addEventListener("click", onClick, options);
		window.addEventListener("keydown", onKeyDown, options);
		window.addEventListener("scroll", scheduleRender, options);
		window.addEventListener("resize", scheduleRender, options);
	}

	function disable() {
		listeners?.abort();
		listeners = null;
		if (frame) cancelAnimationFrame(frame);
		frame = 0;
		overlay?.destroy();
		overlay = null;
		current = null;
		hovered = null;
	}

	return {
		get active() {
			return overlay !== null;
		},
		toggle() {
			if (overlay) disable();
			else enable();
		},
	};
}

async function copyText(text: string): Promise<void> {
	try {
		await navigator.clipboard.writeText(text);
	} catch {
		// The async clipboard API needs a secure context and page focus.
		// Fall back to the older copy command for plain http pages.
		const textarea = document.createElement("textarea");
		textarea.value = text;
		textarea.style.cssText = "position: fixed; opacity: 0;";
		document.documentElement.append(textarea);
		textarea.select();
		document.execCommand("copy");
		textarea.remove();
	}
}

window.__componentLens ??= createInspector();
window.__componentLens.toggle();
