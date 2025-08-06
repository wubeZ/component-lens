let tooltip: HTMLDivElement;

export function showTooltip(name: string, x: number, y: number) {
  if (!tooltip) {
    tooltip = document.createElement("div");
    tooltip.style.position = "fixed";
    tooltip.style.zIndex = "9999";
    tooltip.style.background = "#222";
    tooltip.style.color = "#fff";
    tooltip.style.padding = "4px 8px";
    tooltip.style.borderRadius = "4px";
    tooltip.style.fontFamily = "monospace";
    document.body.appendChild(tooltip);
  }
  tooltip.textContent = name;
  tooltip.style.left = x + 12 + "px";
  tooltip.style.top = y + 12 + "px";
}
