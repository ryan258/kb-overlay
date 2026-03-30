const { DEFAULT_SETTINGS, SETTINGS_KEY } = globalThis.KeyboardNavOverlayShared;

const toggleButton = document.querySelector("#toggle-overlay");
const rescanButton = document.querySelector("#rescan-page");
const themeSelect = document.querySelector("#theme");
const opacityInput = document.querySelector("#opacity");
const opacityValue = document.querySelector("#opacity-value");
const showHintsCheckbox = document.querySelector("#show-hints");
const statusElement = document.querySelector("#page-status");
const supportElement = document.querySelector("#page-support");

void initializePopup().catch((error) => {
  console.warn("Keyboard Navigation Overlay popup failed to initialize.", error);
  statusElement.textContent = "Popup failed to initialize.";
});

async function initializePopup() {
  bindEvents();
  renderSettings(await loadSettings());
  await refreshPageState();
}

function bindEvents() {
  toggleButton.addEventListener("click", async () => {
    await runPageAction({ action: "toggleOverlay" });
  });

  rescanButton.addEventListener("click", async () => {
    await runPageAction({ action: "rescanFocusableElements" });
  });

  themeSelect.addEventListener("change", saveSettingsFromForm);
  opacityInput.addEventListener("input", () => {
    opacityValue.textContent = `${opacityInput.value}%`;
  });
  opacityInput.addEventListener("change", saveSettingsFromForm);
  showHintsCheckbox.addEventListener("change", saveSettingsFromForm);
}

async function loadSettings() {
  try {
    const stored = await chrome.storage.sync.get(SETTINGS_KEY);
    return {
      ...DEFAULT_SETTINGS,
      ...(stored[SETTINGS_KEY] || {}),
    };
  } catch (error) {
    console.warn("Keyboard Navigation Overlay could not load popup settings.", error);
    return { ...DEFAULT_SETTINGS };
  }
}

function renderSettings(settings) {
  themeSelect.value = settings.theme;
  opacityInput.value = String(Math.round(settings.opacity * 100));
  opacityValue.textContent = `${opacityInput.value}%`;
  showHintsCheckbox.checked = settings.showHints;
}

async function saveSettingsFromForm() {
  const nextSettings = {
    theme: themeSelect.value,
    opacity: Number(opacityInput.value) / 100,
    showHints: showHintsCheckbox.checked,
  };

  try {
    await chrome.storage.sync.set({ [SETTINGS_KEY]: nextSettings });
    statusElement.textContent = "Settings saved.";
  } catch (error) {
    console.warn("Keyboard Navigation Overlay could not save settings.", error);
    statusElement.textContent = "Settings could not be saved.";
  }
}

async function runPageAction(message) {
  try {
    const response = await sendMessageToActiveTab(message);
    supportElement.hidden = true;
    toggleButton.disabled = false;
    rescanButton.disabled = false;
    applyState(response);
  } catch (error) {
    console.warn("Keyboard Navigation Overlay could not reach the current tab.", error);
    supportElement.hidden = false;
    toggleButton.disabled = true;
    rescanButton.disabled = true;
    statusElement.textContent = "This page does not support the live overlay.";
  }
}

async function refreshPageState() {
  try {
    const response = await sendMessageToActiveTab({ action: "getOverlayState" });
    supportElement.hidden = true;
    toggleButton.disabled = false;
    rescanButton.disabled = false;
    applyState(response);
  } catch (error) {
    supportElement.hidden = false;
    toggleButton.disabled = true;
    rescanButton.disabled = true;
    statusElement.textContent = "Open a standard web page to use the live overlay.";
  }
}

function applyState(response) {
  if (!response?.ok) {
    statusElement.textContent = "The page is ready, but no overlay state is available yet.";
    return;
  }

  const stateLabel = response.overlayVisible ? "visible" : "hidden";
  const currentTarget = response.currentLabel ? ` Current: ${response.currentLabel}.` : "";

  statusElement.textContent = `Overlay ${stateLabel}. ${response.focusableCount} focus targets detected.${currentTarget}`;
}

async function sendMessageToActiveTab(message) {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });

  if (!tab?.id) {
    throw new Error("No active tab found.");
  }

  return chrome.tabs.sendMessage(tab.id, message);
}
