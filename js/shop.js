/* Shop: Produktraster, Filter, Warenkorb, Demo-Checkout */

(function () {
  "use strict";

  const ART = window.ARTWORKS || [];
  const grid = document.getElementById("productGrid");
  const cartList = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  const cartEmpty = document.getElementById("cartEmpty");
  const checkoutBtn = document.getElementById("checkoutBtn");
  const checkoutMsg = document.getElementById("checkoutMsg");
  const lightbox = document.getElementById("shopLightbox");
  const lightboxCard = document.getElementById("shopLightboxCard");
  const filterBar = document.getElementById("shopFilters");

  let activeFilter = "Alle";

  const categories = ["Alle", "Öl", "Acryl", "Mischtechnik", "Sonstiges"];

  function categoryOf(art) {
    if (/mischtechnik/i.test(art.technique)) return "Mischtechnik";
    if (/öl/i.test(art.technique)) return "Öl";
    if (/acryl/i.test(art.technique)) return "Acryl";
    return "Sonstiges";
  }

  function buildFilters() {
    categories.forEach((cat) => {
      const chip = document.createElement("button");
      chip.className = "chip" + (cat === activeFilter ? " active" : "");
      chip.textContent = cat;
      chip.addEventListener("click", () => {
        activeFilter = cat;
        filterBar.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c === chip));
        renderGrid();
      });
      filterBar.appendChild(chip);
    });
  }

  function renderGrid() {
    const items = activeFilter === "Alle" ? ART : ART.filter(a => categoryOf(a) === activeFilter);
    grid.innerHTML = "";
    items.forEach((art) => {
      const card = document.createElement("article");
      card.className = "product-card";
      card.innerHTML =
        '<div class="product-art" data-id="' + art.id + '" style="background:' + art.bg + '" title="' + art.title + ' ansehen"></div>' +
        '<div class="product-body">' +
          '<h3>' + art.title + "</h3>" +
          '<div class="meta">' + art.technique + " · " + art.size + " · " + art.year + "</div>" +
          '<div class="price">' + art.price.toLocaleString("de-DE") + " €</div>" +
          '<button class="btn primary small add-btn" data-id="' + art.id + '">In den Warenkorb</button>' +
        "</div>";
      grid.appendChild(card);
    });
  }

  grid.addEventListener("click", (e) => {
    const add = e.target.closest(".add-btn");
    if (add) {
      window.Cart.add(add.dataset.id);
      add.textContent = "✓ Im Warenkorb";
      setTimeout(() => (add.textContent = "In den Warenkorb"), 1500);
      renderCart();
      return;
    }
    const artEl = e.target.closest(".product-art");
    if (artEl) openLightbox(artEl.dataset.id);
  });

  function openLightbox(id) {
    const art = ART.find(a => a.id === id);
    if (!art) return;
    lightboxCard.innerHTML =
      '<div class="lightbox-art" style="background:' + art.bg + '"></div>' +
      '<div class="lightbox-info">' +
        '<div class="meta">' + art.technique + " · " + art.size + "</div>" +
        "<h3>" + art.title + " (" + art.year + ")</h3>" +
        "<p>" + art.desc + "</p>" +
        '<div class="price">' + art.price.toLocaleString("de-DE") + " €</div>" +
        '<div class="lightbox-actions">' +
          '<button class="btn primary" id="slAdd">In den Warenkorb</button>' +
          '<button class="btn" id="slClose">Schließen</button>' +
        "</div>" +
      "</div>";
    lightboxCard.querySelector("#slAdd").addEventListener("click", (e) => {
      window.Cart.add(art.id);
      e.target.textContent = "✓ Hinzugefügt";
      renderCart();
      setTimeout(() => (e.target.textContent = "In den Warenkorb"), 1600);
    });
    lightboxCard.querySelector("#slClose").addEventListener("click", closeLightbox);
    lightbox.classList.add("open");
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
  }

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  function renderCart() {
    const items = window.Cart.read();
    cartList.innerHTML = "";
    cartEmpty.style.display = items.length ? "none" : "block";
    checkoutBtn.style.display = items.length ? "block" : "none";
    checkoutMsg.style.display = "none";

    items.forEach((item) => {
      const art = ART.find(a => a.id === item.id);
      if (!art) return;
      const li = document.createElement("li");
      li.innerHTML =
        '<div class="cart-thumb" style="background:' + art.bg + '"></div>' +
        '<div>' +
          '<div class="cart-item-title">' + art.title + "</div>" +
          '<div class="cart-item-qty">' +
            '<button data-act="dec" data-id="' + art.id + '" aria-label="Weniger">−</button>' +
            "<span>" + item.qty + "</span>" +
            '<button data-act="inc" data-id="' + art.id + '" aria-label="Mehr">+</button>' +
          "</div>" +
        "</div>" +
        '<div class="cart-item-price">' + (art.price * item.qty).toLocaleString("de-DE") + " €</div>";
      cartList.appendChild(li);
    });

    cartTotal.textContent = window.Cart.total().toLocaleString("de-DE") + " €";
  }

  cartList.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const item = window.Cart.read().find(i => i.id === btn.dataset.id);
    if (!item) return;
    window.Cart.setQty(btn.dataset.id, btn.dataset.act === "inc" ? item.qty + 1 : item.qty - 1);
    renderCart();
  });

  checkoutBtn.addEventListener("click", () => {
    window.Cart.clear();
    renderCart();
    checkoutMsg.style.display = "block";
  });

  buildFilters();
  renderGrid();
  renderCart();
})();
