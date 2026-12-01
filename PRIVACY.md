# Privacy policy

Component Lens, effective 2026-12-02.

Component Lens does not collect, store, or transmit any data. It has no analytics and makes no network requests. Nothing you see or do on a page leaves your browser.

## Permissions

The extension requests two permissions:

- `activeTab` gives the extension access to the current tab only after you click the toolbar icon or press Alt+Shift+C. It does not grant access to any other tab or to any page you have not turned it on for.
- `scripting` lets the extension inject its inspector script into that tab.

## When the script runs

The extension reads nothing on a page until you turn on inspect mode. When you do, it injects a script into the current tab. The script reads React component names from the elements you hover and draws an outline and a label on the page. When you click, it writes the component name to your clipboard. Pressing Esc, clicking the icon again, or pressing the shortcut again turns inspect mode off.

The script keeps no record of the pages you visit or the components you inspect.

## Contact

Ask questions or report problems at https://github.com/wubeZ/component-lens/issues.
