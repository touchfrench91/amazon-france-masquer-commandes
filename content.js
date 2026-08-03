const STORAGE_KEY = "hiddenOrders";
const PANEL_VISIBLE_KEY = "panelVisible";
const ORDER_ID_REGEX = /\d{3}-\d{7}-\d{7}/;

function findOrderCards() {
  return Array.from(document.querySelectorAll(".order-card"));
}

function getOrderId(card) {
  const attr = card.getAttribute("data-order-id");
  if (attr) {
    const match = attr.match(ORDER_ID_REGEX);
    if (match) return match[0];
  }
  const match = card.textContent.match(ORDER_ID_REGEX);
  return match ? match[0] : null;
}

async function getHidden() {
  const data = await chrome.storage.local.get(STORAGE_KEY);
  return data[STORAGE_KEY] || [];
}

async function getPanelVisible() {
  const data = await chrome.storage.local.get(PANEL_VISIBLE_KEY);
  return data[PANEL_VISIBLE_KEY] || false;
}

async function toggleHidden(orderId) {
  const hidden = await getHidden();
  const next = hidden.includes(orderId)
    ? hidden.filter(id => id !== orderId)
    : [...hidden, orderId];
  await chrome.storage.local.set({ [STORAGE_KEY]: next });
  return next;
}

async function unhideOrder(orderId) {
  const hidden = await getHidden();
  const next = hidden.filter(id => id !== orderId);
  await chrome.storage.local.set({ [STORAGE_KEY]: next });
}

async function applyVisibility() {
  const hidden = await getHidden();
  findOrderCards().forEach(card => {
    const id = getOrderId(card);
    if (id && hidden.includes(id)) {
      card.classList.add("amz-hidden-order");
    } else {
      card.classList.remove("amz-hidden-order");
    }
    card.classList.add("amz-checked");
  });
  renderPanel();
}

function injectButtons() {
  findOrderCards().forEach(card => {
    if (card.querySelector(".amz-hide-btn")) return;
    const id = getOrderId(card);
    if (!id) return;

    const btn = document.createElement("button");
    btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;
    btn.title = "Masquer cette commande";
    btn.className = "amz-hide-btn";
    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      await toggleHidden(id);
      applyVisibility();
    });

    const header = card.querySelector(".order-header") || card;
    header.appendChild(btn);
  });
}

let lastRenderedIds = "";
let lastPanelVisible = null;

async function renderPanel() {
  let panel = document.getElementById("amz-hidden-panel");
  if (!panel) {
    panel = document.createElement("div");
    panel.id = "amz-hidden-panel";
    document.body.appendChild(panel);
  }

  const visible = await getPanelVisible();
  const hidden = await getHidden();
  const signature = hidden.join(",") + "|" + visible;

  if (signature === lastRenderedIds) return;
  lastRenderedIds = signature;

  if (!visible || hidden.length === 0) {
    panel.innerHTML = "";
    panel.style.display = "none";
    return;
  }

  panel.style.display = "block";
  panel.innerHTML = `
    <div class="amz-panel-title">Commandes masquées (${hidden.length})</div>
    <div class="amz-panel-list">
      ${hidden.map(id => `
        <div class="amz-panel-item">
          <span>${id}</span>
          <button class="amz-unhide-btn" data-id="${id}">Réafficher</button>
        </div>
      `).join("")}
    </div>
  `;

  panel.querySelectorAll(".amz-unhide-btn").forEach(btn => {
    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      await unhideOrder(btn.dataset.id);
      lastRenderedIds = "";
      await applyVisibility();
    });
  });
}

chrome.storage.onChanged.addListener((changes) => {
  if (changes[PANEL_VISIBLE_KEY]) {
    lastRenderedIds = "";
    renderPanel();
  }
});

let debounceTimer = null;
const observer = new MutationObserver(() => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    injectButtons();
    applyVisibility();
  }, 150);
});

observer.observe(document.body, { childList: true, subtree: true });

injectButtons();
applyVisibility();