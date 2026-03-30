(function initializeKeyboardNavigationOverlayShared(global) {
  if (global.KeyboardNavOverlayShared) {
    return;
  }

  global.KeyboardNavOverlayShared = Object.freeze({
    SETTINGS_KEY: "keyboardNavOverlaySettings",
    DEFAULT_SETTINGS: Object.freeze({
      theme: "system",
      opacity: 0.92,
      showHints: true,
    }),
  });
})(globalThis);
