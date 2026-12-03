/* Gemeinsame Logik: Navigation + Warenkorb-Speicher (localStorage) */

(function () {
  "use strict";

  const CART_KEY = "museum_cart_v1";

  window.Cart = {
    read() {
      try {
        const raw = localStorage.getItem(CART_KEY);
        const items = raw ? JSON.parse(raw) : [];
        return Array.isArray(items) ? items.filter(i => i && i.id && i.qty > 0) : [];
      } catch {
        return [];
      }
    },
    write(items) {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
      updateBadge();
    },
    add(id, qty = 1) {
      const items = this.read();
      const found = items.find(i => i.id === id);
      if (found) found.qty += qty;
      else items.push({ id, qty });
      this.write(items);
    },
    setQty(id, qty) {
      let items = this.read();
      if (qty <= 0) items = items.filter(i => i.id !== id);
      else {
        const found = items.find(i => i.id === id);
        if (found) found.qty = qty;
      }
      this.write(items);
    },
    clear() {
      this.write([]);
    },
    total() {
      return this.read().reduce((sum, i) => {
        const art = (window.ARTWORKS || []).find(a => a.id === i.id);
        return art ? sum + art.price * i.qty : sum;
      }, 0);
    },
    count() {
      return this.read().reduce((n, i) => n + i.qty, 0);
    }
  };

  function updateBadge() {
    const badge = document.querySelector(".cart-count");
    if (!badge) return;
    const n = window.Cart.count();
    badge.textContent = String(n);
    badge.style.display = n > 0 ? "inline-flex" : "none";
  }

  window.addEventListener("storage", updateBadge);
  document.addEventListener("DOMContentLoaded", updateBadge);
})();
