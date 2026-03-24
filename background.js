// Background service worker for the extension
chrome.action.onClicked.addListener((tab) => {
  // Send a message to the content script to toggle the overlay
  chrome.tabs.sendMessage(tab.id, { action: "toggleOverlay" });
});

// Listen for installation
chrome.runtime.onInstalled.addListener(() => {
  console.log("Keyboard Navigation Overlay installed");
});