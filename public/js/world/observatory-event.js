// Kitsune Observatory expansion portal for Kitsune World.
// Launches a compact floating portal card to the standalone /observatory/ celestial dome.

export function mountObservatoryEvent(view) {
  const wrap = document.createElement("div");
  wrap.className = "kw-ob-modal";
  wrap.style.cssText = [
    "position:fixed",
    "inset:0",
    "z-index:1200",
    "display:grid",
    "place-items:center",
    "background:rgba(4,7,18,0.68)",
    "backdrop-filter:blur(8px)",
    "padding:20px",
  ].join(";");

  const state = (() => {
    try { return JSON.parse(localStorage.getItem("kitsuneObservatory.state.v1") || "{}"); }
    catch { return {}; }
  })();
  const found = state.discovered ? Object.keys(state.discovered).length : 0;
  const meteors = Number(state.meteorsCaught) || 0;

  wrap.innerHTML = `
    <div style="width:min(460px,100%);background:linear-gradient(160deg,#0b1128,#1a1f45);border:1px solid rgba(251,191,36,0.38);border-radius:20px;padding:24px;color:#eef2ff;box-shadow:0 24px 64px rgba(0,0,0,0.55);font-family:inherit">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px">
        <div>
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.1em;color:#fbbf24;font-weight:700">New Expansion · Celestial Dome</div>
          <h2 style="margin:6px 0 4px;font-size:22px">✦ Kitsune Observatory</h2>
        </div>
        <button type="button" data-close style="border:0;background:rgba(255,255,255,0.1);color:#fff;width:32px;height:32px;border-radius:999px;cursor:pointer;font-size:16px">×</button>
      </div>
      <p style="margin:8px 0 16px;font-size:13.5px;line-height:1.55;color:rgba(226,232,240,0.82)">
        Trace 12 original Kitsune constellations, catch shooting stars, launch wish comets, inspect the real-time moon phase &amp; 2027 meteor shower calendar, and play the pentatonic star-harp.
      </p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:18px">
        <div style="padding:10px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);text-align:center">
          <strong style="display:block;font-size:18px;color:#fbbf24">${found}/12</strong>
          <small style="font-size:11px;color:rgba(226,232,240,0.7)">Constellations traced</small>
        </div>
        <div style="padding:10px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);text-align:center">
          <strong style="display:block;font-size:18px;color:#7dd3fc">${meteors}</strong>
          <small style="font-size:11px;color:rgba(226,232,240,0.7)">Shooting stars caught</small>
        </div>
      </div>
      <div style="display:flex;gap:10px;justify-content:flex-end">
        <button type="button" data-close style="padding:10px 14px;border-radius:10px;border:1px solid rgba(255,255,255,0.18);background:transparent;color:#e2e8f0;font-weight:600;cursor:pointer">Later</button>
        <a href="/observatory/" style="padding:10px 18px;border-radius:10px;background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#141010;font-weight:800;text-decoration:none;display:inline-flex;align-items:center">Open Observatory →</a>
      </div>
    </div>
  `;

  const close = () => wrap.remove();
  wrap.addEventListener("click", (e) => {
    if (e.target === wrap || e.target.closest("[data-close]")) close();
  });

  (view || document.body).appendChild(wrap);
  return close;
}
