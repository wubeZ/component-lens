# Component Lens

Hover any element on a React page and Component Lens shows which component rendered it, and which components rendered that one.

It is a Chrome extension for React 16 to 19 dev servers that needs no React DevTools and no build plugin.

![Component Lens shows "ShopPage › ProductGrid › ProductCard" above a product card on hover](docs/demo.gif)

## Install

Component Lens is coming soon to the Chrome Web Store.

To install the latest release:

1. Download `component-lens.zip` from the [latest release](https://github.com/wubeZ/component-lens/releases/latest) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the unzipped folder.

To build from source, run `npm install` and `npm run build`, then load the `dist/` folder the same way.

## Use it

1. Open a React app that runs in development mode, such as `npm run dev` in a Vite or Next.js project.
2. Click the Component Lens icon, or press Alt+Shift+C.
3. Hover an element. An outline marks the component, and a label such as `App › Sidebar › NavItem` names it. The last name is the component whose code created the element. Up to three names before it show the components that rendered that one.
4. Click to copy the component name. The page's own click handler does not run while inspect mode is on.
5. Press Esc, or click the icon again, to turn inspect mode off.

The label leaves out wrapper components that only pass children through, such as routers and error boundaries. In the Next.js App Router, the label also names server components.

## Limits

- Production builds minify component names to one or two letters. When the label sees a name that short, it adds "(minified, use a dev build)".
- Chrome blocks extensions on `chrome://` pages and in the Chrome Web Store. The icon shows "off" there.
- Inspect mode covers the top frame only. Components inside an `iframe` show no label.

## How it works

The extension does nothing until you click the icon. The click grants the `activeTab` permission for that tab, and the extension injects one script. Three details make the lookup work.

**The isolated world.** Chrome runs extension content scripts in an isolated world. They share the page's DOM but not its JavaScript objects, so a content script can't see anything React stores. Component Lens injects its script with `chrome.scripting.executeScript({ world: "MAIN" })`, which runs it in the page's own JavaScript context, next to React.

**The DevTools hook.** React DevTools reads `window.__REACT_DEVTOOLS_GLOBAL_HOOK__`, an object that React reports its renderers and commits to. React only reports to the hook if the hook exists before React loads. The React DevTools extension creates it, and some dev setups, such as React Refresh in Vite, create a minimal one. Component Lens does not depend on the hook. It reads React's data from the DOM instead, so it works without React DevTools and on pages that loaded before you turned it on.

**The fiber walk.** React keeps a fiber, its internal record of a rendered element, on every DOM node it creates. The fiber sits under a key with a random suffix: `__reactFiber$` in React 17 and later, `__reactInternalInstance$` in React 16. From the hovered node's fiber, the script follows `_debugOwner`, which React dev builds set to the component that created the element. Each owner points to its own owner, so the chain gives the label: `App › Sidebar › NavItem`. React 19 also records server components in this chain. Production builds don't set `_debugOwner`, so the script falls back to walking `fiber.return` up to the enclosing components.

Fibers are private to React and can change in any release. The tests in `tests/unit/` render the same component tree with real React 16, 17, 18, and 19 to catch that.

## Development

Install the dependencies and the React test fixtures:

```sh
npm install
npm run test:setup
```

These scripts are available:

- `npm run build` builds the extension into `dist/`.
- `npm run typecheck` runs the TypeScript compiler.
- `npm test` runs the unit tests in `tests/unit/` with Vitest and jsdom.
- `npm run test:e2e` builds the extension and runs the Playwright tests in `tests/e2e/` in Chromium.
- `npm run zip` builds `component-lens.zip` for the Chrome Web Store.
- `node scripts/record-demo.mjs` records `docs/demo.gif` and writes the store images to `store-assets/`. It needs `ffmpeg` and a fresh `npm run build`.

## Release a version

1. Set the new version in `package.json` and `public/manifest.json`.
2. Write the changes as the message of an annotated tag: `git tag -a v0.2.0`.
3. Push the tag: `git push origin v0.2.0`.

The Release workflow checks that the tag matches both versions, runs every test, and creates a GitHub release with `component-lens.zip`. The tag message becomes the release notes.

## Privacy

Component Lens collects no data and makes no network requests. See [PRIVACY.md](PRIVACY.md).

## License

[MIT](LICENSE)
