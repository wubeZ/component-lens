import { ReactAdapter } from "./react";
import type { FrameworkAdapter } from "./shared";

const adapters: FrameworkAdapter[] = [ReactAdapter];

export function getComponentNameFromFramework(el: HTMLElement): string | null {
  const active = adapters.find((f) => f.detect(el));
  return active?.getComponentName(el) || null;
}
