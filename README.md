# Component Lens

Hover any element on a React page and Component Lens shows which component rendered it, and which components rendered that one.

It is a Chrome extension for React 16 to 19 dev servers that needs no React DevTools and no build plugin.

![Component Lens shows "ShopPage › ProductGrid › ProductCard" above a product card on hover](docs/demo.gif)

## Install

Component Lens is not in the Chrome Web Store. You install it from a GitHub release, which takes about a minute.

You need Chrome 111 or later. Other Chromium browsers at version 111 or later, such as Edge and Brave, load the same folder the same way, but only Chrome is tested.

1. Download `component-lens.zip` from the [latest release](https://github.com/wubeZ/component-lens/releases/latest).
2. Unzip it to a folder you will keep, such as `~/Extensions/component-lens`. Chrome loads the extension from this folder every time it starts, so don't delete it.
3. Open `chrome://extensions` in Chrome.
4. Turn on **Developer mode** in the top-right corner.
5. Click **Load unpacked** and pick the unzipped folder. The folder you pick contains `manifest.json`.
6. Click the puzzle-piece icon in the toolbar, then click the pin next to Component Lens. The icon now stays in the toolbar.

Chrome may show a notice about extensions in developer mode when it starts. You can dismiss it. It appears for every extension that isn't from the Chrome Web Store.

To build from source instead, run `npm install` and `npm run build`, then load the `dist/` folder in step 5.

## Use it

1. Open a React app that runs in development mode, such as `npm run dev` in a Vite or Next.js project.
2. Click the Component Lens icon, or press Alt+Shift+C.
3. Hover an element. An outline marks the component, and a label such as `App › Sidebar › NavItem` names it. The last name is the component whose code created the element. Up to three names before it show the components that rendered that one.
4. Click to copy the component name. The page's own click handler does not run while inspect mode is on, so you can click buttons and links safely.
5. Press Esc, or click the icon again, to turn inspect mode off.

The label leaves out wrapper components that only pass children through, such as routers and error boundaries. In the Next.js App Router, the label also names server components.

Inspect mode lasts until you turn it off or the page reloads. After a reload, click the icon again.

To change the shortcut, open `chrome://extensions/shortcuts` and edit the Component Lens entry.

## Update or remove it

To update, download the new `component-lens.zip`, replace the files in your folder with the new ones, and click the reload arrow on the Component Lens card in `chrome://extensions`.

To remove it, click **Remove** on the Component Lens card in `chrome://extensions`, then delete the folder.

## Troubleshooting

If no label appears when you hover:

- Check that the page uses React. The label appears only on elements that React rendered.
- Check that the app runs a development build. Production builds still show a label, but with minified names.
- Check the toolbar icon. If it shows "off", Chrome doesn't allow extensions on that page.
- If the element is inside an `iframe`, Component Lens can't see it.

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
- `npm run zip` builds `component-lens.zip`, the file each release attaches.
- `node scripts/record-demo.mjs` records `docs/demo.gif` and writes promo images to `store-assets/`. It needs `ffmpeg` and a fresh `npm run build`.

## Release a version

1. Set the new version in `package.json` and `public/manifest.json`.
2. Write the release notes in a file, such as `notes.md`. Make the first line the version, then a blank line, then the changes.
3. Create an annotated tag from that file: `git tag -a v0.2.0 --cleanup=verbatim -F notes.md`. Without `--cleanup=verbatim`, git deletes every line that starts with `#`, including Markdown headings.
4. Push the tag: `git push origin v0.2.0`.

The Release workflow checks that the tag matches both versions, runs every test, and creates a GitHub release with `component-lens.zip`. Everything after the first line of the tag message becomes the release notes.

## Privacy

Component Lens collects no data and makes no network requests. See [PRIVACY.md](PRIVACY.md).

## License

[MIT](LICENSE)
