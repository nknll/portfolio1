/* Museum: Aufbau des 3D-Korridors + Steuerung */

(function () {
  "use strict";

  const ART = window.ARTWORKS || [];
  const CORRIDOR = { width: 340, halfW: 170, halfH: 170, zNear: 200, zFar: -1800 };
  const SLOTS = [150, 500, 850, 1200, 1550];
  const SIZES = [
    { w: 190, h: 240 },
    { w: 160, h: 200 },
    { w: 220, h: 170 },
    { w: 170, h: 220 },
    { w: 200, h: 190 }
  ];

  const world = document.getElementById("world");
  const wallLeft = document.getElementById("wallLeft");
  const wallRight = document.getElementById("wallRight");
  const wallEnd = document.getElementById("wallEnd");
  const lightbox = document.getElementById("lightbox");
  const lightboxCard = document.getElementById("lightboxCard");

  let camX = 0;
  let camZ = 120;
  let yaw = 0;
  let bob = 0;
  const keys = Object.create(null);
  let modalOpen = false;
  let yawVelocity = 0;

  /* ---------- Wände bestücken ---------- */

  function buildWall(wall, ids, side) {
    ids.forEach((id, i) => {
      const art = ART.find(a => a.id === id);
      if (!art) return;
      const size = SIZES[i % SIZES.length];
      const el = document.createElement("div");
      el.className = "artwork";
      el.style.left = SLOTS[i] + "px";
      el.style.top = (340 - size.h) / 2 - 10 + "px";
      el.style.width = size.w + "px";
      el.style.height = size.h + "px";
      el.dataset.id = art.id;
      el.innerHTML =
        '<div class="art-surface" style="background:' + art.bg + '"></div>' +
        '<div class="plaque">' + art.title + ", " + art.year + "</div>";
      wall.appendChild(el);
    });

    for (let i = 0; i < 4; i++) {
      const s = document.createElement("div");
      s.className = "sconce";
      s.style.left = 325 + i * 400 + "px";
      s.style.top = 70 + "px";
      wall.appendChild(s);
    }
  }

  function buildEndWall() {
    const door = document.createElement("div");
    door.className = "exit-door";
    door.id = "exitDoor";
    door.innerHTML = "<span>Museumsshop</span><span>→</span>";
    door.addEventListener("click", () => (window.location.href = "shop.html"));
    wallEnd.appendChild(door);
  }

  buildWall(wallLeft, ["sonnenweg", "nachtblau", "terraverde", "goldstunde", "feuermeer"], "left");
  buildWall(wallRight, ["rosenfallback", "aschefliege", "kaltlicht", "fjordseele", "violettstille"], "right");
  buildEndWall();

  /* ---------- Bewegung ---------- */

  function step(dt) {
    const turning = (keys.turnLeft ? -1 : 0) + (keys.turnRight ? 1 : 0);
    yawVelocity += (turning * 90 - yawVelocity) * Math.min(1, dt * 10);
    if (turning === 0) yawVelocity *= Math.max(0, 1 - dt * 8);
    yaw += yawVelocity * dt;

    const rad = (yaw * Math.PI) / 180;
    const fwd = { x: Math.sin(rad), z: -Math.cos(rad) };
    const right = { x: Math.cos(rad), z: Math.sin(rad) };

    let vx = 0;
    let vz = 0;
    const SPEED = 260;
    if (keys.forward) { vx += fwd.x; vz += fwd.z; }
    if (keys.back) { vx -= fwd.x; vz -= fwd.z; }
    if (keys.strafeLeft) { vx -= right.x; vz -= right.z; }
    if (keys.strafeRight) { vx += right.x; vz += right.z; }

    const len = Math.hypot(vx, vz);
    if (len > 0) {
      camX += (vx / len) * SPEED * dt;
      camZ += (vz / len) * SPEED * dt;
      bob = Math.sin(performance.now() / 140) * 3;
    } else {
      bob *= 0.9;
    }

    camX = Math.max(-115, Math.min(115, camX));
    camZ = Math.max(-1640, Math.min(170, camZ));

    world.style.transform =
      "translate3d(" + (-camX) + "px," + (-bob) + "px," + (-camZ) + "px) rotateY(" + yaw + "deg)";
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!modalOpen) step(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* ---------- Eingaben ---------- */

  const KEYMAP = {
    ArrowUp: "forward", KeyW: "forward",
    ArrowDown: "back", KeyS: "back",
    ArrowLeft: "turnLeft",
    ArrowRight: "turnRight",
    KeyA: "strafeLeft",
    KeyD: "strafeRight"
  };

  document.addEventListener("keydown", (e) => {
    if (modalOpen) {
      if (e.key === "Escape") closeLightbox();
      return;
    }
    const action = KEYMAP[e.code];
    if (action) {
      e.preventDefault();
      keys[action] = true;
    }
  });
  document.addEventListener("keyup", (e) => {
    const action = KEYMAP[e.code];
    if (action) keys[action] = false;
  });

  document.querySelectorAll("[data-move]").forEach((btn) => {
    const action = btn.dataset.move;
    const on = (e) => { e.preventDefault(); keys[action] = true; };
    const off = () => { keys[action] = false; };
    btn.addEventListener("pointerdown", on);
    btn.addEventListener("pointerup", off);
    btn.addEventListener("pointerleave", off);
    btn.addEventListener("pointercancel", off);
  });

  /* ---------- Lightbox ---------- */

  function openLightbox(id) {
    const art = ART.find(a => a.id === id);
    if (!art) return;
    modalOpen = true;
    Object.keys(keys).forEach(k => (keys[k] = false));
    lightboxCard.innerHTML =
      '<div class="lightbox-art" style="background:' + art.bg + '"></div>' +
      '<div class="lightbox-info">' +
        '<div class="meta">' + art.technique + " · " + art.size + "</div>" +
        "<h3>" + art.title + " (" + art.year + ")</h3>" +
        "<p>" + art.desc + "</p>" +
        '<div class="price">' + art.price.toLocaleString("de-DE") + " €</div>" +
        '<div class="lightbox-actions">' +
          '<button class="btn primary" id="lbAdd">In den Warenkorb</button>' +
          '<a class="btn ghost" href="shop.html">Zum Shop</a>' +
          '<button class="btn" id="lbClose">Weiter im Museum</button>' +
        "</div>" +
      "</div>";
    lightboxCard.querySelector("#lbAdd").addEventListener("click", (e) => {
      window.Cart.add(art.id);
      e.target.textContent = "✓ Hinzugefügt";
      setTimeout(() => (e.target.textContent = "In den Warenkorb"), 1600);
    });
    lightboxCard.querySelector("#lbClose").addEventListener("click", closeLightbox);
    lightbox.classList.add("open");
  }

  function closeLightbox() {
    modalOpen = false;
    lightbox.classList.remove("open");
  }

  [wallLeft, wallRight].forEach(wall =>
    wall.addEventListener("click", (e) => {
      const el = e.target.closest(".artwork");
      if (el) openLightbox(el.dataset.id);
    })
  );
  document.getElementById("lbX").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
})();
