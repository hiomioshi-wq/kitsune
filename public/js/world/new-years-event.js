// New Year's 2027 — Midnight Lantern Festival expansion for Kitsune World.
// Shares Starlight Sparks, 108 Joya no Kane bells, Wish Lanterns, Omikuji fortunes,
// fireworks palettes, and the cross-app Passport with every Kitsune spinoff.

import {
  stampVisitedApp,
  openNewYearsModal,
  launchFireworkVolley,
  showNYToast,
  injectNYStyles,
} from "../new-years-2027.js";

export function mountNewYearsEvent(view) {
  injectNYStyles();
  const stamp = stampVisitedApp("world");
  if (stamp.first) {
    showNYToast("🎆 New Year's 2027 Passport stamped: Kitsune World (+40 ✦ · +25 Koban)");
  }

  let closeModal = null;
  const open = () => {
    if (closeModal) {
      closeModal();
      closeModal = null;
    }
    closeModal = openNewYearsModal({
      appId: "world",
      appName: "Kitsune World · Midnight Lantern Festival",
      onClose: () => { closeModal = null; },
    });
  };

  const dock = document.createElement("button");
  dock.type = "button";
  dock.className = "kw-ny-dock";
  dock.hidden = true;
  dock.setAttribute("aria-label", "Open New Year's 2027 Festival");
  dock.addEventListener("click", () => {
    open();
    launchFireworkVolley(3, false);
  });

  const host = view || document.body;
  host.appendChild(dock);

  // Auto-open on load so clicking "Load" in World Extras launches the festival immediately.
  open();

  return () => {
    if (closeModal) {
      try { closeModal(); } catch {}
      closeModal = null;
    }
    dock.remove();
  };
}
