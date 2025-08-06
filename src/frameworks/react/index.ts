import { getComponentName } from "./getComponentInfo";
import type { FrameworkAdapter } from "../shared";

export const ReactAdapter: FrameworkAdapter = {
  detect: () => !!(window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__,
  getComponentName,
};
