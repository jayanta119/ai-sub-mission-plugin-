// content.js — injected into every page
// Listens for fill commands from popup

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'fill') {
    // Already handled by executeScript in popup.js — this is a backup listener
    sendResponse({ ok: true });
  }
});
