# Component Lens

A Chrome extension that shows which React component rendered the element under your pointer.

One click on the toolbar icon, no DevTools, no build plugin, and you see which component rendered an element and which components rendered that one. Production builds minify component names, so use it on dev servers and staging builds.

![Component Lens demo](docs/demo.gif)

## Install

Component Lens is coming soon to the [Chrome Web Store](https://chromewebstore.google.com/).

To install from source:

1. Run `npm install`.
2. Run `npm run build`.
3. Open `chrome://extensions` and turn on Developer mode.
4. Click Load unpacked and pick the `dist/` folder.

## Usage

Inspect mode works in the current tab only:

- Click the toolbar icon or press Alt+Shift+C to turn on inspect mode.
- Hover any element. An outline appears around the component's DOM element, with a label such as `App › Sidebar › NavItem`. The last name is the component whose code created the element. Up to three components come before it: the one that rendered `NavItem`, the one that rendered that one, and so on. Wrapper components that only pass children through, such as routers and error boundaries, are left out.
- Click to copy the component name to the clipboard. The page's own click handler does not run, and the label shows "Copied".
- Press Esc, click the icon again, or press the shortcut again to turn inspect mode off.

You do not need React DevTools installed.

## Supported versions

Component Lens supports React 16, 17, 18, and 19 in Chrome. It works with Vite and Next.js dev servers. In the Next.js App Router, the label also names server components, which never run in the browser.

## Limits

Component Lens does not work everywhere:

- Production builds minify component names. When a name has one or two characters, the label adds "(minified, use a dev build)".
- Chrome blocks script injection on some pages, such as `chrome://` pages and the Chrome Web Store. Inspect mode does not turn on there, and the icon shows "off".
- Inspect mode covers the top frame only. Components inside an `iframe` show no label.

## How it works

When you turn on inspect mode, the extension injects a script into the page's main world with `chrome.scripting.executeScript`. On hover, the script reads the React fiber from the DOM node's `__reactFiber$` key (React 17 and later) or `__reactInternalInstance$` key (React 16). In dev builds, React records an owner for each element: the component whose code created it. The script follows that owner chain and reads each component's `displayName` or `name`. React 19 includes server components in the chain. Production builds record no owners, so the script follows the enclosing components instead.

## Development

Install the dependencies and the React fixtures once. Each folder in `test-apps/` installs its own React version, so the tests run against React 16, 17, 18, and 19:

```sh
npm install
npm run test:setup
```

These scripts are available:

- `npm run build` builds the extension into `dist/`.
- `npm run typecheck` runs the TypeScript compiler with no output.
- `npm test` runs the unit tests in `tests/unit/` with Vitest and jsdom.
- `npm run test:e2e` builds the extension and the fixtures, then runs the Playwright tests in `tests/e2e/` in Chromium.
- `npm run zip` builds `component-lens.zip` for the Chrome Web Store.

## Privacy

Component Lens collects no data and makes no network requests. See [PRIVACY.md](PRIVACY.md).

## License

[MIT](LICENSE)
