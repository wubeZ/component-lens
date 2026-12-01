// Injects the inspector into the active tab when you click the toolbar icon.
// The Alt+Shift+C shortcut is bound to `_execute_action` in the manifest, so
// it fires this same listener. Both grant `activeTab` for the current page.

chrome.action.onClicked.addListener((tab) => {
	if (tab.id === undefined) return;
	chrome.scripting
		.executeScript({
			target: { tabId: tab.id },
			files: ["inspector.js"],
			world: "MAIN",
		})
		.catch(() => {
			// Chrome blocks injection on chrome:// pages, the Chrome Web Store,
			// and other extensions' pages. Show that on the icon.
			void chrome.action.setBadgeText({ tabId: tab.id, text: "off" });
		});
});
