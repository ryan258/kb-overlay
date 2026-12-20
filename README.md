# Keyboard Navigation Overlay

Keyboard Navigation Overlay is a Manifest V3 Chrome extension that adds a keyboard-first navigation panel to any standard web page.

## Canonical project

This is the maintained successor to `keyboard-nav-overlay` and
`keyboard-nav-overlay-94bf7e`. Their original source remains in their archive
folders. Use only this extension at runtime; Chrome settings from another
unpacked extension ID do not transfer automatically.

## Features

- Toggle an on-page overlay with `?`
- Move through focusable elements with `Tab`, `Shift+Tab`, `J`, and `K`
- Activate the selected target with `Enter` or `L`
- Refresh the current page scan from the overlay or popup
- Change overlay theme and opacity from the popup
- Use the extension command `Alt+Shift+K` to toggle the overlay from Chrome

## Project Structure

- `manifest.json` wires the extension together
- `shared.js` centralizes extension-wide constants used by the background, popup, and content script
- `background.js` initializes default settings and handles the keyboard shortcut command
- `content.js` scans the page, renders the overlay (with inline styles inside a shadow root), and manages keyboard navigation
- `popup.html`, `popup.css`, and `popup.js` provide the toolbar popup controls
- `icons/` contains the extension icons used by the manifest

## How It Works

The content script runs on standard pages matched by `<all_urls>`. It scans for focusable elements, keeps a current index, and highlights the selected target when the overlay is visible. The overlay UI is rendered inside a shadow root so page-level CSS does not leak into the panel. The popup stores user preferences with `chrome.storage.sync`, and the content script listens for storage changes so the overlay updates without reloading the page.

The background service worker is lightweight. It sets default settings on install and listens for the `toggle-overlay` command so the overlay can be opened with a Chrome-level shortcut.

## Load It In Chrome

1. Open `chrome://extensions`
2. Enable Developer mode
3. Click Load unpacked
4. Select this repository directory

## Usage

1. Open any regular web page
2. Click the extension icon to open the popup, or press `Alt+Shift+K`
3. Toggle the overlay
4. Move through page targets with the keyboard
5. Press `Enter` or `L` to activate the selected element

The popup exposes the current page state when the page supports content scripts. Restricted pages such as some Chrome internal pages will not accept live overlay controls.

## Notes

- Settings are saved with `chrome.storage.sync`
- The content script ignores the overlay's own controls when building the page target list
- The extension is intended for Chromium-based browsers that support Manifest V3

## License

No license file is currently included in this repository.
