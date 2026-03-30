(function bootstrapKeyboardNavigationOverlay() {
  const { DEFAULT_SETTINGS, SETTINGS_KEY } = globalThis.KeyboardNavOverlayShared;
  const HIGHLIGHT_STYLE_ID = "kb-overlay-highlight-style";

  const MUTATION_OBSERVER_CONFIG = {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["tabindex", "disabled", "hidden", "style", "class", "aria-hidden"],
  };

  const OVERLAY_CSS = `
:host {
  all: initial;
  --kb-overlay-opacity: 0.92;
  --kb-bg: rgba(248, 250, 252, 0.94);
  --kb-panel-border: rgba(15, 23, 42, 0.12);
  --kb-panel-shadow: rgba(15, 23, 42, 0.2);
  --kb-text: #0f172a;
  --kb-muted: #475569;
  --kb-accent: #0f766e;
  --kb-accent-soft: rgba(15, 118, 110, 0.12);
  --kb-pill: rgba(15, 23, 42, 0.08);
  position: fixed;
  top: 18px;
  right: 18px;
  z-index: 2147483647;
  width: min(360px, calc(100vw - 32px));
  opacity: 0;
  transform: translateY(-12px) scale(0.98);
  pointer-events: none;
  transition: opacity 180ms ease, transform 180ms ease;
  color: var(--kb-text);
  display: block;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}

:host,
:host * {
  box-sizing: border-box;
}

:host([data-theme="dark"]) {
  --kb-bg: rgba(15, 23, 42, 0.94);
  --kb-panel-border: rgba(148, 163, 184, 0.18);
  --kb-panel-shadow: rgba(2, 6, 23, 0.5);
  --kb-text: #e2e8f0;
  --kb-muted: #cbd5e1;
  --kb-accent: #38bdf8;
  --kb-accent-soft: rgba(56, 189, 248, 0.16);
  --kb-pill: rgba(148, 163, 184, 0.12);
}

:host([data-visible="true"]) {
  opacity: var(--kb-overlay-opacity);
  transform: translateY(0) scale(1);
  pointer-events: auto;
}

.kb-overlay__panel {
  border: 1px solid var(--kb-panel-border);
  border-radius: 18px;
  background: var(--kb-bg);
  box-shadow: 0 24px 60px var(--kb-panel-shadow);
  backdrop-filter: blur(18px);
  padding: 18px;
}

.kb-overlay__header,
.kb-overlay__list-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.kb-overlay__header {
  margin-bottom: 14px;
}

.kb-overlay__header-actions {
  display: flex;
  gap: 8px;
}

.kb-overlay__eyebrow,
.kb-overlay__section-label,
.kb-overlay__metric-label {
  margin: 0;
  color: var(--kb-muted);
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.kb-overlay__title {
  margin: 4px 0 0;
  font-size: 20px;
  line-height: 1.1;
}

.kb-overlay__icon-button {
  appearance: none;
  border: 0;
  border-radius: 999px;
  background: var(--kb-pill);
  color: inherit;
  padding: 8px 12px;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.kb-overlay__summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}

.kb-overlay__metric {
  border-radius: 14px;
  background: var(--kb-pill);
  padding: 10px 12px;
}

.kb-overlay__metric strong {
  display: block;
  margin-top: 6px;
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.kb-overlay__current,
.kb-overlay__list-wrap {
  border-radius: 14px;
  background: var(--kb-accent-soft);
  padding: 12px;
}

.kb-overlay__list-wrap {
  margin-top: 12px;
}

.kb-overlay__active-label,
.kb-overlay__active-meta {
  display: block;
}

.kb-overlay__active-label {
  margin-top: 6px;
  font-size: 15px;
  line-height: 1.4;
}

.kb-overlay__active-meta,
.kb-overlay__empty {
  margin: 6px 0 0;
  color: var(--kb-muted);
  font-size: 12px;
  line-height: 1.5;
}

.kb-overlay__status {
  border-radius: 999px;
  background: var(--kb-pill);
  padding: 4px 9px;
  font-size: 11px;
}

.kb-overlay__list {
  list-style: none;
  margin: 10px 0 0;
  padding: 0;
  display: grid;
  gap: 8px;
}

.kb-overlay__list-item {
  border-radius: 12px;
  padding: 10px;
  background: rgba(255, 255, 255, 0.42);
}

:host([data-theme="dark"]) .kb-overlay__list-item {
  background: rgba(15, 23, 42, 0.46);
}

.kb-overlay__list-item[data-active="true"] {
  border: 1px solid var(--kb-accent);
}

.kb-overlay__list-label,
.kb-overlay__list-meta {
  display: block;
}

.kb-overlay__list-label {
  font-size: 13px;
  font-weight: 700;
}

.kb-overlay__list-meta {
  margin-top: 4px;
  color: var(--kb-muted);
  font-size: 11px;
}

.kb-overlay__footer {
  margin-top: 12px;
  display: grid;
  grid-template-columns: repeat(4, auto);
  gap: 8px 10px;
  color: var(--kb-muted);
  font-size: 11px;
}

@media (max-width: 640px) {
  :host {
    left: 16px;
    right: 16px;
    width: auto;
  }

  .kb-overlay__summary {
    grid-template-columns: 1fr;
  }

  .kb-overlay__footer {
    grid-template-columns: repeat(2, auto);
  }
}
`;

  if (window.__kbOverlayLoaded) {
    return;
  }

  window.__kbOverlayLoaded = true;

  const FOCUSABLE_SELECTOR = [
    "a[href]",
    "button:not([disabled])",
    "input:not([type='hidden']):not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "summary",
    "iframe",
    "audio[controls]",
    "video[controls]",
    "[contenteditable='true']",
    "[tabindex]:not([tabindex='-1'])",
  ].join(", ");

  let settings = { ...DEFAULT_SETTINGS };
  let focusableElements = [];
  let currentIndex = -1;
  let overlayVisible = false;
  let rescanTimer = 0;
  let mutationObserver = null;
  let observedShadowRoots = new Set();

  let overlayRoot;
  let hostnameElement;
  let countElement;
  let positionElement;
  let activeLabelElement;
  let activeMetaElement;
  let listElement;
  let footerElement;
  let statusElement;
  let emptyStateElement;
  let closeButton;
  let refreshButton;
  let highlightStyleElement;

  void initialize().catch((error) => {
    console.warn("Keyboard Navigation Overlay failed to start.", error);
  });

  async function initialize() {
    settings = await loadSettings();
    createOverlay();
    injectHighlightStyles();
    applySettings();
    attachListeners();
    startMutationObserver();
    refreshFocusableElements({ preserveSelection: false });
  }

  function attachListeners() {
    document.addEventListener("keydown", handleKeydown, true);
    document.addEventListener("focusin", handleFocusIn, true);
    window.addEventListener("resize", scheduleRefresh);
    window.addEventListener("hashchange", scheduleRefresh);

    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (!message?.action) {
        sendResponse({ ok: false });
        return;
      }

      if (message.action === "toggleOverlay") {
        toggleOverlay();
        sendResponse(buildStateResponse());
        return;
      }

      if (message.action === "rescanFocusableElements") {
        refreshFocusableElements({ preserveSelection: true });
        sendResponse(buildStateResponse());
        return;
      }

      if (message.action === "getOverlayState") {
        sendResponse(buildStateResponse());
        return;
      }

      sendResponse({ ok: false });
    });

    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "sync" || !changes[SETTINGS_KEY]) {
        return;
      }

      settings = {
        ...DEFAULT_SETTINGS,
        ...(changes[SETTINGS_KEY].newValue || {}),
      };

      applySettings();
      refreshFocusableElements({ preserveSelection: true });
    });

    closeButton.addEventListener("click", () => {
      hideOverlay();
    });

    refreshButton.addEventListener("click", () => {
      refreshFocusableElements({ preserveSelection: true });
    });
  }

  async function loadSettings() {
    try {
      const stored = await chrome.storage.sync.get(SETTINGS_KEY);
      return {
        ...DEFAULT_SETTINGS,
        ...(stored[SETTINGS_KEY] || {}),
      };
    } catch (error) {
      console.warn("Keyboard Navigation Overlay could not read saved settings.", error);
      return { ...DEFAULT_SETTINGS };
    }
  }

  function createOverlay() {
    overlayRoot = document.createElement("div");
    overlayRoot.id = "kb-overlay-root";
    overlayRoot.setAttribute("aria-hidden", "true");
    overlayRoot.dataset.visible = "false";
    const shadowRoot = overlayRoot.attachShadow({ mode: "open" });

    shadowRoot.innerHTML = `
      <style>${OVERLAY_CSS}</style>
      <section class="kb-overlay__panel" role="dialog" aria-label="Keyboard navigation overlay">
        <header class="kb-overlay__header">
          <div>
            <p class="kb-overlay__eyebrow">Keyboard overlay</p>
            <h2 class="kb-overlay__title">Navigate without a mouse</h2>
          </div>
          <div class="kb-overlay__header-actions">
            <button type="button" class="kb-overlay__icon-button" id="kb-overlay-refresh" aria-label="Refresh focusable elements">Refresh</button>
            <button type="button" class="kb-overlay__icon-button" id="kb-overlay-close" aria-label="Hide overlay">Close</button>
          </div>
        </header>

        <div class="kb-overlay__summary">
          <article class="kb-overlay__metric">
            <span class="kb-overlay__metric-label">Page</span>
            <strong id="kb-overlay-hostname">Current tab</strong>
          </article>
          <article class="kb-overlay__metric">
            <span class="kb-overlay__metric-label">Targets</span>
            <strong id="kb-overlay-count">0</strong>
          </article>
          <article class="kb-overlay__metric">
            <span class="kb-overlay__metric-label">Position</span>
            <strong id="kb-overlay-position">-</strong>
          </article>
        </div>

        <section class="kb-overlay__current">
          <p class="kb-overlay__section-label">Current target</p>
          <strong class="kb-overlay__active-label" id="kb-overlay-active-label">Scanning page...</strong>
          <p class="kb-overlay__active-meta" id="kb-overlay-active-meta">Looking for links, buttons, form fields, and custom focusable elements.</p>
        </section>

        <section class="kb-overlay__list-wrap">
          <div class="kb-overlay__list-header">
            <p class="kb-overlay__section-label">Nearby targets</p>
            <span class="kb-overlay__status" id="kb-overlay-status">Ready</span>
          </div>
          <ol class="kb-overlay__list" id="kb-overlay-list"></ol>
          <p class="kb-overlay__empty" id="kb-overlay-empty">No focusable elements are currently available on this page.</p>
        </section>

        <footer class="kb-overlay__footer" id="kb-overlay-footer">
          <span>?</span>
          <span>Toggle</span>
          <span>Tab / Shift+Tab</span>
          <span>Move</span>
          <span>J / K</span>
          <span>Step</span>
          <span>Enter / L</span>
          <span>Activate</span>
          <span>Esc</span>
          <span>Hide</span>
        </footer>
      </section>
    `;

    document.documentElement.appendChild(overlayRoot);

    hostnameElement = shadowRoot.querySelector("#kb-overlay-hostname");
    countElement = shadowRoot.querySelector("#kb-overlay-count");
    positionElement = shadowRoot.querySelector("#kb-overlay-position");
    activeLabelElement = shadowRoot.querySelector("#kb-overlay-active-label");
    activeMetaElement = shadowRoot.querySelector("#kb-overlay-active-meta");
    listElement = shadowRoot.querySelector("#kb-overlay-list");
    footerElement = shadowRoot.querySelector("#kb-overlay-footer");
    statusElement = shadowRoot.querySelector("#kb-overlay-status");
    emptyStateElement = shadowRoot.querySelector("#kb-overlay-empty");
    closeButton = shadowRoot.querySelector("#kb-overlay-close");
    refreshButton = shadowRoot.querySelector("#kb-overlay-refresh");
  }

  function applySettings() {
    if (mutationObserver) {
      mutationObserver.disconnect();
    }

    const resolvedTheme = resolveTheme(settings.theme);

    overlayRoot.dataset.theme = resolvedTheme;
    overlayRoot.style.setProperty("--kb-overlay-opacity", String(settings.opacity));
    updateHighlightColors(resolvedTheme);
    footerElement.hidden = !settings.showHints;

    if (mutationObserver) {
      observeAllRoots();
    }
  }

  function injectHighlightStyles() {
    highlightStyleElement = document.getElementById(HIGHLIGHT_STYLE_ID);

    if (highlightStyleElement) {
      return;
    }

    highlightStyleElement = document.createElement("style");
    highlightStyleElement.id = HIGHLIGHT_STYLE_ID;

    (document.head || document.documentElement).appendChild(highlightStyleElement);
  }

  function updateHighlightColors(resolvedTheme) {
    if (!highlightStyleElement) {
      return;
    }

    const color = resolvedTheme === "dark" ? "#38bdf8" : "#0f766e";
    const glow = resolvedTheme === "dark" ? "rgba(56, 189, 248, 0.22)" : "rgba(15, 118, 110, 0.15)";

    highlightStyleElement.textContent = `
      [data-kb-overlay-active="true"] {
        outline: 3px solid ${color} !important;
        outline-offset: 3px !important;
        box-shadow: 0 0 0 6px ${glow} !important;
        scroll-margin: 120px !important;
      }
    `;
  }

  function resolveTheme(theme) {
    if (theme !== "system") {
      return theme;
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function startMutationObserver() {
    mutationObserver = new MutationObserver(() => {
      if (overlayVisible) {
        scheduleRefresh();
      }
    });

    observeAllRoots();
  }

  function observeAllRoots() {
    mutationObserver.observe(document.documentElement, MUTATION_OBSERVER_CONFIG);

    for (const shadowRoot of observedShadowRoots) {
      mutationObserver.observe(shadowRoot, MUTATION_OBSERVER_CONFIG);
    }
  }

  function scheduleRefresh() {
    if (rescanTimer) {
      window.clearTimeout(rescanTimer);
    }

    rescanTimer = window.setTimeout(() => {
      refreshFocusableElements({ preserveSelection: true });
      rescanTimer = 0;
    }, 120);
  }

  function handleKeydown(event) {
    const editableTarget = isEditableTarget(event.composedPath()[0] || event.target);

    if (
      event.key === "?" &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      !editableTarget
    ) {
      event.preventDefault();
      toggleOverlay();
      return;
    }

    if (!overlayVisible) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      hideOverlay();
      return;
    }

    if (event.key === "Tab") {
      event.preventDefault();
      moveSelection(event.shiftKey ? -1 : 1);
      return;
    }

    if (event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }

    if (event.key === "ArrowDown" || event.key === "j" || event.key === "J") {
      event.preventDefault();
      moveSelection(1);
      return;
    }

    if (event.key === "ArrowUp" || event.key === "k" || event.key === "K") {
      event.preventDefault();
      moveSelection(-1);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      setCurrentIndex(0, true);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      setCurrentIndex(focusableElements.length - 1, true);
      return;
    }

    if (event.key === "r" || event.key === "R") {
      event.preventDefault();
      refreshFocusableElements({ preserveSelection: true });
      return;
    }

    if (event.key === "Enter" || event.key === "l" || event.key === "L") {
      event.preventDefault();
      activateCurrentElement();
    }
  }

  function handleFocusIn(event) {
    if (!overlayVisible) {
      return;
    }

    if (event.composedPath().includes(overlayRoot)) {
      return;
    }

    const focused = event.composedPath()[0];
    const index = focusableElements.indexOf(focused);

    if (index === -1) {
      return;
    }

    currentIndex = index;
    updateSelection({ moveFocus: false });
  }

  function toggleOverlay() {
    if (overlayVisible) {
      hideOverlay();
      return;
    }

    showOverlay();
  }

  function showOverlay() {
    refreshFocusableElements({ preserveSelection: true });
    overlayVisible = true;
    overlayRoot.dataset.visible = "true";
    overlayRoot.setAttribute("aria-hidden", "false");

    if (currentIndex === -1 && focusableElements.length > 0) {
      currentIndex = 0;
    }

    updateSelection({ moveFocus: true });
    setStatus("Overlay visible");
  }

  function hideOverlay() {
    overlayVisible = false;
    overlayRoot.dataset.visible = "false";
    overlayRoot.setAttribute("aria-hidden", "true");
    clearHighlightedElements();
    setStatus("Overlay hidden");
  }

  function refreshFocusableElements({ preserveSelection }) {
    const previousElement = preserveSelection ? focusableElements[currentIndex] : null;
    const discoveredShadowRoots = new Set();

    focusableElements = queryFocusableElements(document, discoveredShadowRoots).filter((element) =>
      isUsableFocusable(element)
    );

    for (const sr of discoveredShadowRoots) {
      if (mutationObserver && !observedShadowRoots.has(sr)) {
        mutationObserver.observe(sr, MUTATION_OBSERVER_CONFIG);
      }
    }

    observedShadowRoots = discoveredShadowRoots;

    if (focusableElements.length === 0) {
      currentIndex = -1;
      updateSelection({ moveFocus: false });
      return;
    }

    if (preserveSelection && previousElement) {
      const preservedIndex = focusableElements.indexOf(previousElement);

      if (preservedIndex !== -1) {
        currentIndex = preservedIndex;
      }
    }

    if (currentIndex < 0 || currentIndex >= focusableElements.length) {
      currentIndex = findCurrentElementIndex();
    }

    if (currentIndex === -1) {
      currentIndex = 0;
    }

    updateSelection({ moveFocus: false });
  }

  function findCurrentElementIndex() {
    return focusableElements.indexOf(getDeepActiveElement());
  }

  function getDeepActiveElement() {
    let active = document.activeElement;

    while (active?.shadowRoot?.activeElement) {
      active = active.shadowRoot.activeElement;
    }

    return active;
  }

  function moveSelection(direction) {
    if (focusableElements.length === 0) {
      updateSelection({ moveFocus: false });
      return;
    }

    if (currentIndex === -1) {
      currentIndex = 0;
    } else {
      currentIndex = (currentIndex + direction + focusableElements.length) % focusableElements.length;
    }

    updateSelection({ moveFocus: true });
  }

  function setCurrentIndex(index, moveFocus) {
    if (focusableElements.length === 0) {
      return;
    }

    const clampedIndex = Math.max(0, Math.min(index, focusableElements.length - 1));
    currentIndex = clampedIndex;
    updateSelection({ moveFocus });
  }

  function updateSelection({ moveFocus }) {
    hostnameElement.textContent = window.location.hostname || "Current tab";
    countElement.textContent = String(focusableElements.length);
    positionElement.textContent =
      currentIndex === -1 ? "-" : `${currentIndex + 1} / ${focusableElements.length}`;

    clearHighlightedElements();

    if (currentIndex === -1 || focusableElements.length === 0) {
      activeLabelElement.textContent = "No focusable targets found";
      activeMetaElement.textContent =
        "Try another page, or refresh after the page has finished rendering interactive elements.";
      emptyStateElement.hidden = false;
      listElement.replaceChildren();
      return;
    }

    const currentElement = focusableElements[currentIndex];

    if (overlayVisible) {
      currentElement.dataset.kbOverlayActive = "true";
      currentElement.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest",
      });

      if (moveFocus && typeof currentElement.focus === "function") {
        currentElement.focus({ preventScroll: true });
      }
    }

    activeLabelElement.textContent = describeElement(currentElement);
    activeMetaElement.textContent = describeElementMeta(currentElement);
    emptyStateElement.hidden = true;
    renderList();
  }

  function activateCurrentElement() {
    if (currentIndex === -1) {
      return;
    }

    const currentElement = focusableElements[currentIndex];

    if (isTextEntryElement(currentElement)) {
      currentElement.focus({ preventScroll: true });
      hideOverlay();
      return;
    }

    if (typeof currentElement.click === "function") {
      currentElement.click();
      hideOverlay();
      return;
    }

    currentElement.focus({ preventScroll: true });
    hideOverlay();
  }

  function renderList() {
    const fragment = document.createDocumentFragment();
    const previewIndices = buildPreviewIndices();

    listElement.replaceChildren();

    previewIndices.forEach((index) => {
      const element = focusableElements[index];
      const item = document.createElement("li");
      const label = document.createElement("span");
      const meta = document.createElement("span");

      item.className = "kb-overlay__list-item";

      if (index === currentIndex) {
        item.dataset.active = "true";
      }

      label.className = "kb-overlay__list-label";
      label.textContent = `${index + 1}. ${describeElement(element)}`;

      meta.className = "kb-overlay__list-meta";
      meta.textContent = describeElementMeta(element);

      item.appendChild(label);
      item.appendChild(meta);
      fragment.appendChild(item);
    });

    listElement.appendChild(fragment);
  }

  function buildPreviewIndices() {
    if (focusableElements.length === 0 || currentIndex === -1) {
      return [];
    }

    const radius = 2;
    const start = Math.max(0, currentIndex - radius);
    const end = Math.min(focusableElements.length - 1, currentIndex + radius);
    const indices = [];

    for (let index = start; index <= end; index += 1) {
      indices.push(index);
    }

    return indices;
  }

  function queryFocusableElements(root, discoveredShadowRoots) {
    const results = Array.from(root.querySelectorAll(FOCUSABLE_SELECTOR));

    const hosts = root.querySelectorAll("*");

    for (const host of hosts) {
      if (host.shadowRoot && host !== overlayRoot) {
        discoveredShadowRoots.add(host.shadowRoot);
        results.push(...queryFocusableElements(host.shadowRoot, discoveredShadowRoots));
      }
    }

    return results;
  }

  function clearHighlightedElements() {
    clearHighlightsIn(document);
  }

  function clearHighlightsIn(root) {
    root.querySelectorAll("[data-kb-overlay-active='true']").forEach((element) => {
      delete element.dataset.kbOverlayActive;
    });

    for (const host of root.querySelectorAll("*")) {
      if (host.shadowRoot && host !== overlayRoot) {
        clearHighlightsIn(host.shadowRoot);
      }
    }
  }

  function isUsableFocusable(element) {
    if (!(element instanceof HTMLElement)) {
      return false;
    }

    if (element.closest("[hidden], [inert], [aria-hidden='true']")) {
      return false;
    }

    const style = window.getComputedStyle(element);

    if (
      style.display === "none" ||
      style.visibility === "hidden" ||
      style.pointerEvents === "none" ||
      element.getClientRects().length === 0
    ) {
      return false;
    }

    return true;
  }

  function isEditableTarget(target) {
    return isTextEntryElement(target);
  }

  function isTextEntryElement(target) {
    return (
      target instanceof HTMLElement &&
      (target.matches("input, textarea, select") || target.isContentEditable)
    );
  }

  function describeElement(element) {
    const primaryLabel =
      element.getAttribute("aria-label") ||
      element.getAttribute("title") ||
      element.getAttribute("placeholder") ||
      element.textContent ||
      element.getAttribute("name") ||
      element.id ||
      element.tagName.toLowerCase();

    return truncate(primaryLabel.replace(/\s+/g, " ").trim(), 72);
  }

  function describeElementMeta(element) {
    const parts = [element.tagName.toLowerCase()];
    const type = element.getAttribute("type");
    const role = element.getAttribute("role");

    if (type) {
      parts.push(`type=${type}`);
    }

    if (role) {
      parts.push(`role=${role}`);
    }

    if (element.id) {
      parts.push(`#${element.id}`);
    }

    if (element.classList.length > 0) {
      parts.push(`.${Array.from(element.classList).slice(0, 2).join(".")}`);
    }

    return truncate(parts.join(" "), 96);
  }

  function truncate(value, maxLength) {
    if (value.length <= maxLength) {
      return value;
    }

    return `${value.slice(0, maxLength - 3)}...`;
  }

  function buildStateResponse() {
    return {
      ok: true,
      overlayVisible,
      focusableCount: focusableElements.length,
      currentIndex,
      currentLabel:
        currentIndex === -1 ? null : describeElement(focusableElements[currentIndex]),
    };
  }

  function setStatus(value) {
    statusElement.textContent = value;
  }
})();
