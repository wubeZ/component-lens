// Draws the outline and the label inside a Shadow DOM root, so page styles
// can't change them. The host ignores the pointer, so hovering the overlay
// never changes the selection.

const ACCENT = "#22d3ee";
const LABEL_GAP = 4;

const STYLES = `
	:host { all: initial; }
	.outline {
		position: fixed;
		box-sizing: border-box;
		border: 2px solid ${ACCENT};
		background: rgb(34 211 238 / 0.12);
		border-radius: 2px;
	}
	.label {
		position: fixed;
		max-width: min(480px, calc(100vw - 16px));
		box-sizing: border-box;
		padding: 3px 8px;
		border-radius: 4px;
		background: #0f172a;
		color: #f8fafc;
		font: 500 12px/1.4 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		box-shadow: 0 2px 8px rgb(0 0 0 / 0.3);
	}
	[hidden] { display: none; }
`;

export interface Overlay {
	show(element: Element, text: string): void;
	hide(): void;
	destroy(): void;
}

export function createOverlay(): Overlay {
	const host = document.createElement("component-lens-overlay");
	host.style.cssText =
		"position: fixed; inset: 0; z-index: 2147483647; pointer-events: none;";
	const root = host.attachShadow({ mode: "open" });
	root.innerHTML = `<style>${STYLES}</style><div class="outline" hidden></div><div class="label" data-component-lens-label hidden></div>`;
	const outline = root.querySelector<HTMLElement>(".outline")!;
	const label = root.querySelector<HTMLElement>(".label")!;
	document.documentElement.append(host);

	return {
		show(element, text) {
			const rect = element.getBoundingClientRect();
			Object.assign(outline.style, {
				left: `${rect.left}px`,
				top: `${rect.top}px`,
				width: `${rect.width}px`,
				height: `${rect.height}px`,
			});
			outline.hidden = false;

			label.textContent = text;
			label.hidden = false;
			const labelRect = label.getBoundingClientRect();
			// Prefer above the outline. Fall back to inside the top edge when
			// the component touches the top of the viewport.
			const above = rect.top - labelRect.height - LABEL_GAP;
			const top = above >= 0 ? above : Math.max(rect.top, 0) + LABEL_GAP;
			const maxLeft = window.innerWidth - labelRect.width - 8;
			const left = Math.max(8, Math.min(rect.left, maxLeft));
			label.style.top = `${top}px`;
			label.style.left = `${left}px`;
		},
		hide() {
			outline.hidden = true;
			label.hidden = true;
		},
		destroy() {
			host.remove();
		},
	};
}
