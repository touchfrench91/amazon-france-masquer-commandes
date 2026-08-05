// ==UserScript==
// @name         Masquer commandes Amazon France
// @namespace    https://github.com/touchfrench91
// @version      1.0
// @description  Permet de masquer manuellement des commandes sur l'historique de commandes Amazon.fr
// @author       touchfrench91
// @match        https://www.amazon.fr/gp/your-account/order-history*
// @match        https://www.amazon.fr/your-orders/orders*
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_registerMenuCommand
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';

  const STORAGE_KEY = "hiddenOrders";
  const PANEL_VISIBLE_KEY = "panelVisible";
  const ORDER_ID_REGEX = /\d{3}-\d{7}-\d{7}/;

  // --- Styles ---
  const style = document.createElement("style");
  style.textContent = `
    .order-card:not(.amz-checked) {
      visibility: hidden !important;
    }
    .order-card.amz-checked {
      visibility: visible !important;
    }
    .amz-hide-btn {
      margin-left: 10px;
      padding: 4px;
      cursor: pointer;
      background: none;
      border: none;
      display: inline-flex;
      align-items: center;
    }
    .amz-hidden-order {
      display: none !important;
    }
    #amz-hidden-panel {
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 280px;
      max-height: 300px;
      overflow-y: auto;
      background: #fff;
      border: 1px solid #ccc;
      border-radius: 6px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      z-index: 9999;
      font-family: Arial, sans-serif;
      font-size: 13px;
    }
    .amz-panel-title {
      padding: 8px 12px;
      font-weight: bold;
      border-bottom: 1px solid #eee;
      background: #f5f5f5;
    }
    .amz-panel-list {
      padding: 4px;
    }
    .amz-panel-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 6px 8px;
      border-bottom: 1px solid #f0f0f0;
    }
    .amz-unhide-btn {
      padding: 3px 8px;
      font-size: 12px;
      cursor: pointer;
    }
  `;
  document.head.appendChild(style);

  // --- Storage helpers ---
  function getHidden() {
    return GM_getValue(STORAGE_KEY, []);
  }

  function setHidden(list) {
    GM_setValue(STORAGE_KEY, list);
  }

  function getPanelVisible() {
    return GM_getValue(PANEL_VISIBLE_KEY, false);
  }

  function setPanelVisible(value) {
    GM_setValue(PANEL_VISIBLE_KEY, value);
  }

  function toggleHidden(orderId) {
    const hidden = getHidden();
    const next = hidden.includes(orderId)
      ? hidden.filter(id => id !== orderId)
      : [...hidden, orderId];
    setHidden(next);
  }

  function unhideOrder(orderId) {
    const hidden = getHidden();
    setHidden(hidden.filter(id => id !== orderId));
  }

  // --- DOM helpers ---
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

  function applyVisibility() {
    const hidden = getHidden();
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
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        toggleHidden(id);
        applyVisibility();
      });

      const header = card.querySelector(".order-header") || card;
      header.appendChild(btn);
    });
  }

  let lastRenderedSignature = "";

  function renderPanel() {
    let panel = document.getElementById("amz-hidden-panel");
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "amz-hidden-panel";
      document.body.appendChild(panel);
    }

    const visible = getPanelVisible();
    const hidden = getHidden();
    const signature = hidden.join(",") + "|" + visible;

    if (signature === lastRenderedSignature) return;
    lastRenderedSignature = signature;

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
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        unhideOrder(btn.dataset.id);
        lastRenderedSignature = "";
        applyVisibility();
      });
    });
  }

  // --- Menu Tampermonkey (remplace le popup) ---
  GM_registerMenuCommand("Afficher/Masquer le panneau des commandes masquées", () => {
    setPanelVisible(!getPanelVisible());
    lastRenderedSignature = "";
    applyVisibility();
  });

  // --- Observer ---
  let debounceTimer = null;
  const observer = new MutationObserver(() => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      injectButtons();
      applyVisibility();
    }, 150);
  });

  function start() {
    observer.observe(document.body, { childList: true, subtree: true });
    injectButtons();
    applyVisibility();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
