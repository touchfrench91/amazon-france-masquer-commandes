const PANEL_VISIBLE_KEY = "panelVisible";

document.getElementById("togglePanel").addEventListener("click", async () => {
  const data = await chrome.storage.local.get(PANEL_VISIBLE_KEY);
  const current = data[PANEL_VISIBLE_KEY] || false;
  await chrome.storage.local.set({ [PANEL_VISIBLE_KEY]: !current });
});