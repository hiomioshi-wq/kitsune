// Kitsune Terms of Service Gate.
// Requires users to check agreement and type "ACCEPT" before using/signing into Kitsune.
// Stores acceptance + version + timestamp locally in localStorage.

(() => {
  const KEY = "kitsune.tos.accepted.v1";
  const VERSION = "2026-12-28";

  const isAccepted = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "null");
      return Boolean(raw && raw.version === VERSION && raw.acceptedAt);
    } catch {
      return false;
    }
  };

  const saveAccepted = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        version: VERSION,
        acceptedAt: new Date().toISOString(),
      }));
    } catch {}
  };

  const reset = () => {
    try { localStorage.removeItem(KEY); } catch {}
  };

  let gateEl = null;

  function open() {
    if (gateEl) return;
    if (!document.body) {
      document.addEventListener("DOMContentLoaded", open, { once: true });
      return;
    }

    // Inject self-contained styles so gate looks crisp on both v2 and Classic v1
    if (!document.getElementById("kitsune-tos-gate-style")) {
      const st = document.createElement("style");
      st.id = "kitsune-tos-gate-style";
      st.textContent = `
        .kt-tos-bg {
          position: fixed; inset: 0; z-index: 10050;
          display: grid; place-items: center; padding: 20px;
          background: rgba(5, 6, 12, 0.78);
          backdrop-filter: blur(18px) saturate(140%);
          -webkit-backdrop-filter: blur(18px) saturate(140%);
          font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .kt-tos-card {
          width: min(520px, 100%);
          max-height: min(90vh, 720px);
          overflow-y: auto;
          background: var(--surface, #12121a);
          color: var(--ink, #f4f3f0);
          border: 1px solid var(--line-2, rgba(255,255,255,0.16));
          border-radius: 22px;
          padding: 28px;
          box-shadow: 0 28px 80px rgba(0,0,0,0.55);
          display: grid; gap: 16px;
        }
        .kt-tos-eyebrow {
          margin: 0;
          font: 700 11px/1 ui-monospace, SFMono-Regular, Menlo, monospace;
          letter-spacing: 0.12em; text-transform: uppercase;
          color: var(--accent, #f5a623);
        }
        .kt-tos-card h2 {
          margin: 4px 0 0;
          font: 800 24px/1.12 "Plus Jakarta Sans", Inter, system-ui, sans-serif;
          letter-spacing: -0.025em;
        }
        .kt-tos-summary {
          padding: 14px 16px; border-radius: 14px;
          background: var(--surface-2, rgba(255,255,255,0.04));
          border: 1px solid var(--line, rgba(255,255,255,0.1));
          font-size: 13.5px; line-height: 1.5;
          color: var(--muted, #a1a2b5);
          display: grid; gap: 8px;
        }
        .kt-tos-summary strong { color: var(--ink, #f4f3f0); }
        .kt-tos-summary a { color: var(--accent, #f5a623); text-decoration: underline; text-underline-offset: 2px; }
        .kt-tos-check {
          display: flex; align-items: flex-start; gap: 10px;
          font-size: 13.5px; line-height: 1.4; cursor: pointer;
          color: var(--ink, #f4f3f0);
        }
        .kt-tos-check input {
          width: 17px; height: 17px; margin-top: 2px; flex: none;
          accent-color: var(--accent, #f5a623); cursor: pointer;
        }
        .kt-tos-field { display: grid; gap: 6px; font-size: 13px; color: var(--muted, #a1a2b5); }
        .kt-tos-field strong { color: var(--ink, #f4f3f0); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
        .kt-tos-input {
          width: 100%; padding: 11px 14px; border-radius: 12px;
          border: 1px solid var(--line-2, rgba(255,255,255,0.18));
          background: var(--bg, #09090d); color: var(--ink, #f4f3f0);
          font: 600 14px/1.2 ui-monospace, SFMono-Regular, Menlo, monospace;
          letter-spacing: 0.08em; text-transform: uppercase;
        }
        .kt-tos-input:focus {
          outline: none;
          border-color: var(--accent, #f5a623);
          box-shadow: 0 0 0 3px rgba(245, 166, 35, 0.2);
        }
        .kt-tos-btn {
          width: 100%; height: 44px; border: 0; border-radius: 999px;
          background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%);
          color: #fff; font: 700 14.5px/1 "Plus Jakarta Sans", Inter, system-ui, sans-serif;
          cursor: pointer; transition: opacity 160ms ease, transform 140ms ease;
        }
        .kt-tos-btn:disabled {
          opacity: 0.38; cursor: not-allowed;
          filter: grayscale(0.4);
        }
        .kt-tos-btn:not(:disabled):hover { opacity: 0.94; transform: translateY(-1px); }
        .kt-tos-links {
          display: flex; flex-wrap: wrap; justify-content: center; gap: 14px;
          font-size: 12.5px; color: var(--muted, #a1a2b5);
        }
        .kt-tos-links a { color: inherit; text-decoration: none; }
        .kt-tos-links a:hover { color: var(--accent, #f5a623); text-decoration: underline; }
      `;
      document.head.appendChild(st);
    }

    const wrap = document.createElement("div");
    wrap.className = "kt-tos-bg";
    wrap.id = "kitsune-tos-gate";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "kt-tos-title");
    wrap.innerHTML = `
      <form class="kt-tos-card" id="kt-tos-form" autocomplete="off">
        <div>
          <p class="kt-tos-eyebrow">Before you continue</p>
          <h2 id="kt-tos-title">Agree to Kitsune's Terms</h2>
        </div>
        <div class="kt-tos-summary">
          <div><strong>As-is service:</strong> Third-party streams, sites, and catalogs belong to their respective owners and may change at any time.</div>
          <div><strong>Uploads &amp; imports:</strong> Only add content you have the right to use. Anything you upload grants Kitsune a non-exclusive, royalty-free license to host and display it in the app.</div>
          <div><strong>Station Removal / DMCA:</strong> Owners can email <a href="mailto:denjiharumI@gmail.com?subject=Station%20Removal%20%2F%20DMCA%20Request">denjiharumI@gmail.com</a> for immediate removal.</div>
        </div>
        <label class="kt-tos-check">
          <input type="checkbox" id="kt-tos-cb" required>
          <span>I have read and agree to the <a href="/terms.html" target="_blank" rel="noopener noreferrer">Terms of Service</a> and <a href="/dmca.html" target="_blank" rel="noopener noreferrer">Station Removal / DMCA Policy</a>.</span>
        </label>
        <label class="kt-tos-field">
          <span>Type <strong>ACCEPT</strong> to continue</span>
          <input type="text" class="kt-tos-input" id="kt-tos-input" placeholder="ACCEPT" aria-label="Type ACCEPT to agree to the Terms of Service" required>
        </label>
        <button type="submit" class="kt-tos-btn" id="kt-tos-submit" disabled>Agree &amp; Continue</button>
        <div class="kt-tos-links">
          <a href="/terms.html" target="_blank" rel="noopener noreferrer">Read Terms of Service</a>
          <span aria-hidden="true">·</span>
          <a href="/dmca.html" target="_blank" rel="noopener noreferrer">Station Removal / DMCA Contact</a>
        </div>
      </form>
    `;

    document.body.appendChild(wrap);
    gateEl = wrap;

    const cb = wrap.querySelector("#kt-tos-cb");
    const inp = wrap.querySelector("#kt-tos-input");
    const btn = wrap.querySelector("#kt-tos-submit");
    const form = wrap.querySelector("#kt-tos-form");

    const sync = () => {
      const ok = Boolean(cb.checked && inp.value.trim().toUpperCase() === "ACCEPT");
      btn.disabled = !ok;
      return ok;
    };

    cb.addEventListener("change", sync);
    inp.addEventListener("input", sync);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!sync()) return;
      saveAccepted();
      wrap.remove();
      gateEl = null;
      window.dispatchEvent(new CustomEvent("kitsune:tos-accepted", { detail: { version: VERSION } }));
    });

    // Block Escape from dismissing the mandatory gate
    wrap.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
      }
    });

    setTimeout(() => cb.focus(), 40);
  }

  window.KitsuneTosGate = { isAccepted, open, reset, version: VERSION };

  // Skip blocking standalone legal pages if script is ever reused
  const isLegalPage = /\/(terms|dmca)\.html$/i.test(location.pathname);
  if (!isLegalPage && !isAccepted()) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", open, { once: true });
    } else {
      open();
    }
  }
})();
