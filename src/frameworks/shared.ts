export interface FrameworkAdapter {
  detect: (el: HTMLElement) => boolean;
  getComponentName: (el: HTMLElement) => string | null;
}
