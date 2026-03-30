importScripts("shared.js");

const { DEFAULT_SETTINGS, SETTINGS_KEY } = globalThis.KeyboardNavOverlayShared;

chrome.runtime.onInstalled.addListener(async () => {
  try {
    const stored = await chrome.storage.sync.get(SETTINGS_KEY);

    if (!stored[SETTINGS_KEY]) {
      await chrome.storage.sync.set({ [SETTINGS_KEY]: DEFAULT_SETTINGS });
    }
  } catch (error) {
    console.warn("Keyboard Navigation Overlay failed to initialize defaults.", error);
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "toggle-overlay") {
    return;
  }

  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      lastFocusedWindow: true,
    });

    if (!tab?.id) {
      return;
    }

    await chrome.tabs.sendMessage(tab.id, { action: "toggleOverlay" });
  } catch (error) {
    console.warn("Keyboard Navigation Overlay could not toggle the current tab.", error);
  }
});
