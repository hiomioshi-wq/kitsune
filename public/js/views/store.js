// Kitsune App Store & Extension Marketplace (#store)
import { $, $$, esc, icon, modal, toast, confirmBox, debounce } from "../util.js";
import { setCrumbs } from "../main.js";
import { parseMeta } from "../userscripts.js";
import { KIND_META, SUBMISSION_TEMPLATES } from "../store-catalog.js";
import {
  fetchStoreCatalog,
  installExtension,
  uninstallExtension,
  applyThemeExtension,
  injectThemeStyle,
  submitExtensionToStore,
  submitReviewToStore,
  deleteExtensionFromStore,
  launchMiniApp,
  pinMiniAppWidget,
} from "../extensions.js";
import { kvGet } from "../store.js";

const ICON_CHOICES = ["spark", "grid", "book", "compass", "clock", "star", "sliders", "globe", "edit", "chart", "moon", "sun", "comics", "tails"];

function starsHtml(rating = 5) {
  const full = Math.round(rating);
  return `<span class="ext-stars" aria-label="${rating} out of 5 stars">${"★".repeat(full)}${"☆".repeat(Math.max(0, 5 - full))}</span>`;
}

function fmtCount(n) {
  n = Number(n) || 0;
  return n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : String(n);
}

function cardActionLabel(ext) {
  if (!ext.installed) return "Install";
  if (ext.kind === "app") return "Open";
  if (ext.kind === "theme") return "Apply";
  if (ext.kind === "source") return "Browse";
  return "Installed";
}

export async function render(view, _route, params = []) {
  const sub = params[0] || "all";
  if (sub === "submit") {
    return renderSubmitStudio(view, params[1] || null);
  }

  setCrumbs([["App Store", "store"]]);
  let catalog = await fetchStoreCatalog();

  const state = {
    tab: ["all", "app", "userscript", "userstyle", "source", "theme", "installed", "community"].includes(sub) ? sub : "all",
    q: "",
    sort: "featured",
  };

  const draw = () => {
    const installedCount = catalog.filter((x) => x.installed).length;
    const communityCount = catalog.filter((x) => x.community).length;
    const featured = catalog.filter((x) => x.featured).slice(0, 3);

    let list = catalog.filter((x) => {
      if (state.tab === "installed" && !x.installed) return false;
      if (state.tab === "community" && !x.community) return false;
      if (!["all", "installed", "community"].includes(state.tab) && x.kind !== state.tab) return false;
      if (state.q) {
        const hay = `${x.name} ${x.tagline} ${x.author} ${(x.tags || []).join(" ")} ${x.kind}`.toLowerCase();
        if (!hay.includes(state.q.toLowerCase())) return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      if (state.sort === "installs") return (b.installs || 0) - (a.installs || 0);
      if (state.sort === "rating") return (b.rating || 0) - (a.rating || 0) || (b.installs || 0) - (a.installs || 0);
      if (state.sort === "newest") return (b.createdAt || 0) - (a.createdAt || 0);
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (b.community ? 0.5 : 0) - (a.community ? 0.5 : 0) || (b.installs || 0) - (a.installs || 0);
    });

    view.innerHTML = `<div class="ext-page">
      <header class="ext-hero">
        <div class="ext-hero-copy">
          <span class="ext-eyebrow">${icon("store")} Kitsune App Store</span>
          <h1>Extensions, Mini-Apps &amp; Sources</h1>
          <p>Install interactive Mini-Apps, browser Userscripts, Userstyles, OPDS/RSS Sources, and custom UI Themes—or publish your own to the community store.</p>
          <div class="ext-hero-actions">
            <a class="btn btn-accent" href="#store/submit">${icon("plus")}Submit an Extension</a>
            <button class="btn" type="button" id="ext-import-btn">${icon("upload")}Import .json Bundle</button>
            <input type="file" id="ext-import-file" accept=".json,.kitsune-ext.json" hidden>
          </div>
        </div>
        <div class="ext-stats-grid">
          <div class="ext-stat"><strong>${catalog.length}</strong><span>Extensions</span></div>
          <div class="ext-stat"><strong>${installedCount}</strong><span>Installed</span></div>
          <div class="ext-stat"><strong>${communityCount}</strong><span>Community</span></div>
        </div>
      </header>

      ${state.tab === "all" && !state.q && featured.length ? `<section class="ext-featured">
        <h2 class="ext-sec-title">Featured Spotlight</h2>
        <div class="ext-feat-grid">
          ${featured.map((ext) => `<article class="ext-feat-card" data-open="${esc(ext.id)}" style="--ext-accent:${esc(ext.accent || "#f2a03f")}">
            <div class="ext-feat-top">
              <span class="ext-icon-box">${icon(ext.icon || "spark")}</span>
              <span class="ext-kind-pill">${esc(KIND_META[ext.kind]?.label || ext.kind)}</span>
            </div>
            <h3>${esc(ext.name)}</h3>
            <p>${esc(ext.tagline)}</p>
            <div class="ext-card-foot">
              <span class="ext-meta">${starsHtml(ext.rating)} ${ext.rating} · ${fmtCount(ext.installs)} installs</span>
              <button class="btn btn-sm ${ext.installed ? "" : "btn-accent"}" type="button" data-act="${esc(ext.id)}">${cardActionLabel(ext)}</button>
            </div>
          </article>`).join("")}
        </div>
      </section>` : ""}

      <section class="ext-controls">
        <div class="ext-tabs" role="tablist">
          ${[
            ["all", "All"],
            ["app", "Mini-Apps"],
            ["userscript", "Userscripts"],
            ["userstyle", "Userstyles"],
            ["source", "Sources"],
            ["theme", "Themes"],
            ["community", `Community (${communityCount})`],
            ["installed", `Installed (${installedCount})`],
          ].map(([id, label]) => `<button type="button" role="tab" class="ext-tab${state.tab === id ? " on" : ""}" data-tab="${id}">${esc(label)}</button>`).join("")}
        </div>
        <div class="ext-search-row">
          <label class="ext-search-box">${icon("search")}<input id="ext-q" type="search" value="${esc(state.q)}" placeholder="Search apps, scripts, themes, tags…" aria-label="Search extensions"></label>
          <select id="ext-sort" class="field ext-sort" aria-label="Sort extensions">
            <option value="featured" ${state.sort === "featured" ? "selected" : ""}>Featured</option>
            <option value="installs" ${state.sort === "installs" ? "selected" : ""}>Most Installed</option>
            <option value="rating" ${state.sort === "rating" ? "selected" : ""}>Top Rated</option>
            <option value="newest" ${state.sort === "newest" ? "selected" : ""}>Newest</option>
          </select>
        </div>
      </section>

      <section class="ext-grid" aria-live="polite">
        ${list.length ? list.map((ext) => `<article class="ext-card${ext.installed ? " installed" : ""}" data-open="${esc(ext.id)}" style="--ext-accent:${esc(ext.accent || "#f2a03f")}">
          <div class="ext-card-head">
            <span class="ext-icon-box">${icon(ext.icon || KIND_META[ext.kind]?.icon || "spark")}</span>
            <div class="ext-card-titles">
              <div class="ext-card-title-row">
                <h3>${esc(ext.name)}</h3>
                ${ext.verified ? `<span class="ext-badge" title="Verified">${icon("check")}</span>` : ""}
                ${ext.community ? `<span class="ext-badge community">Community</span>` : ""}
              </div>
              <small>by ${esc(ext.author || "Community")} · v${esc(ext.version || "1.0.0")} · ${esc(KIND_META[ext.kind]?.label || ext.kind)}</small>
            </div>
          </div>
          <p class="ext-card-desc">${esc(ext.tagline)}</p>
          <div class="ext-tags">${(ext.tags || []).slice(0, 4).map((t) => `<span>#${esc(t)}</span>`).join("")}</div>
          <div class="ext-card-foot">
            <span class="ext-meta">${starsHtml(ext.rating)} <b>${ext.rating}</b> (${ext.reviewCount}) · ${fmtCount(ext.installs)}</span>
            <div class="ext-card-btns">
              ${ext.kind === "theme" && !ext.installed ? `<button class="btn btn-sm" type="button" data-preview="${esc(ext.id)}">Preview</button>` : ""}
              <button class="btn btn-sm ${ext.installed ? "" : "btn-accent"}" type="button" data-act="${esc(ext.id)}">${cardActionLabel(ext)}</button>
            </div>
          </div>
        </article>`).join("") : `<div class="ext-empty">
          <strong>No extensions match that filter.</strong>
          <p class="muted">Try another search term, or build and submit your own extension!</p>
          <a class="btn btn-accent" href="#store/submit">${icon("plus")}Submit an Extension</a>
        </div>`}
      </section>
    </div>`;

    wireEvents();
  };

  const wireEvents = () => {
    const qInput = $("#ext-q", view);
    if (qInput) {
      qInput.oninput = debounce(() => {
        state.q = qInput.value.trim();
        draw();
        const nextQ = $("#ext-q", view);
        if (nextQ) { nextQ.focus(); nextQ.setSelectionRange(nextQ.value.length, nextQ.value.length); }
      }, 150);
    }

    $("#ext-sort", view)?.addEventListener("change", (e) => {
      state.sort = e.target.value;
      draw();
    });

    $("#ext-import-btn", view)?.addEventListener("click", () => $("#ext-import-file", view).click());
    $("#ext-import-file", view)?.addEventListener("change", async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        const saved = await submitExtensionToStore(parsed);
        await installExtension(saved);
        catalog = await fetchStoreCatalog();
        toast(`Imported & installed “${saved.name}”!`);
        draw();
      } catch (err) {
        toast(err.message || "Couldn't import that extension bundle.");
      }
    });

    view.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.onclick = () => {
        state.tab = btn.dataset.tab;
        draw();
      };
    });

    view.querySelectorAll("[data-preview]").forEach((btn) => {
      btn.onclick = async (e) => {
        e.stopPropagation();
        const ext = catalog.find((x) => x.id === btn.dataset.preview);
        if (!ext) return;
        injectThemeStyle(ext.code, ext.themeConfig?.mode || "dark");
        toast(`Previewing “${ext.name}”. Install to keep it!`);
      };
    });

    view.querySelectorAll("[data-act]").forEach((btn) => {
      btn.onclick = async (e) => {
        e.stopPropagation();
        const ext = catalog.find((x) => x.id === btn.dataset.act);
        if (!ext) return;
        if (!ext.installed) {
          try {
            await installExtension(ext);
            catalog = await fetchStoreCatalog();
            toast(`Installed “${ext.name}”!`);
            draw();
            if (ext.kind === "app") launchMiniApp(ext);
          } catch (err) {
            toast(err.message || "Install failed.");
          }
        } else {
          if (ext.kind === "app") launchMiniApp(ext);
          else if (ext.kind === "theme") { await applyThemeExtension(ext); toast(`Applied “${ext.name}”.`); }
          else if (ext.kind === "source") location.hash = "sources";
          else openDetailModal(ext);
        }
      };
    });

    view.querySelectorAll("[data-open]").forEach((card) => {
      card.onclick = (e) => {
        if (e.target.closest("button, a")) return;
        const ext = catalog.find((x) => x.id === card.dataset.open);
        if (ext) openDetailModal(ext);
      };
    });
  };

  const openDetailModal = (ext) => {
    const paintModal = (m) => {
      const cur = catalog.find((x) => x.id === ext.id) || ext;
      const body = $(".ext-detail-wrap", m.root);
      if (!body) return;
      body.innerHTML = `
        <div class="ext-detail-head" style="--ext-accent:${esc(cur.accent || "#f2a03f")}">
          <span class="ext-icon-box lg">${icon(cur.icon || "spark")}</span>
          <div>
            <div class="ext-card-title-row">
              <h2 style="margin:0">${esc(cur.name)}</h2>
              ${cur.verified ? `<span class="ext-badge">Verified</span>` : ""}
              ${cur.community ? `<span class="ext-badge community">Community</span>` : ""}
            </div>
            <p class="muted" style="margin:4px 0 8px">by <strong>${esc(cur.author || "Community")}</strong> · v${esc(cur.version || "1.0.0")} · ${esc(KIND_META[cur.kind]?.label || cur.kind)}</p>
            <div class="ext-meta">${starsHtml(cur.rating)} <b>${cur.rating}</b> (${cur.reviewCount} reviews) · ${Number(cur.installs || 0).toLocaleString()} installs</div>
          </div>
        </div>
        <p class="ext-detail-desc">${esc(cur.description || cur.tagline)}</p>
        ${(cur.permissions || []).length ? `<div class="ext-perms"><strong>Permissions:</strong> ${cur.permissions.map((p) => `<code>${esc(p)}</code>`).join(" ")}</div>` : ""}
        <div class="ext-detail-actions">
          ${cur.installed
            ? `${cur.kind === "app" ? `<button class="btn btn-accent" type="button" id="ed-launch">${icon("play")}Launch Mini-App</button><button class="btn" type="button" id="ed-pin">${icon("expand")}Pin Widget</button>` : ""}
               ${cur.kind === "theme" ? `<button class="btn btn-accent" type="button" id="ed-apply">${icon("spark")}Apply Theme</button>` : ""}
               ${cur.kind === "source" ? `<a class="btn btn-accent" href="#sources">${icon("globe")}Open in Sources</a>` : ""}
               <button class="btn" type="button" id="ed-uninst">${icon("trash")}Uninstall</button>`
            : `<button class="btn btn-accent" type="button" id="ed-inst">${icon("download")}Install ${esc(KIND_META[cur.kind]?.label || "Extension")}</button>
               ${cur.kind === "theme" ? `<button class="btn" type="button" id="ed-prev">Live Preview</button>` : ""}
               ${cur.kind === "app" ? `<button class="btn" type="button" id="ed-launch">${icon("play")}Try Before Installing</button>` : ""}`}
          <button class="btn" type="button" id="ed-export">${icon("download")}Export .json</button>
          ${cur.community ? `<button class="btn" type="button" id="ed-edit">${icon("edit")}Edit / Update</button><button class="btn" type="button" id="ed-del">${icon("trash")}Remove from Store</button>` : ""}
        </div>
        <details class="ext-code-details">
          <summary>Inspect Source Code (${((cur.code || "").length / 1024).toFixed(1)} KB)</summary>
          <pre class="us-code">${esc((cur.code || "").slice(0, 25000))}</pre>
        </details>
        <div class="ext-reviews">
          <h3>Ratings &amp; Reviews</h3>
          <form id="ed-rev-form" class="ext-rev-form">
            <div class="ext-rev-top">
              <label>Rating
                <select id="ed-rev-rate" class="field">
                  <option value="5">★★★★★ (5)</option>
                  <option value="4">★★★★☆ (4)</option>
                  <option value="3">★★★☆☆ (3)</option>
                  <option value="2">★★☆☆☆ (2)</option>
                  <option value="1">★☆☆☆☆ (1)</option>
                </select>
              </label>
              <label>Your name <input id="ed-rev-name" class="field" placeholder="Reader" maxlength="40"></label>
            </div>
            <textarea id="ed-rev-text" class="field" rows="2" placeholder="Share your experience with this extension…" required></textarea>
            <button class="btn btn-sm btn-accent" type="submit">Post Review</button>
          </form>
          <div class="ext-rev-list">
            ${(cur.reviews || []).length ? cur.reviews.map((r) => `<div class="ext-rev-item">
              <div class="ext-rev-item-head"><strong>${esc(r.author)}</strong><span>${starsHtml(r.rating)}</span></div>
              <p>${esc(r.comment)}</p>
            </div>`).join("") : `<p class="muted">No reviews yet. Be the first to review!</p>`}
          </div>
        </div>`;

      $("#ed-inst", m.root)?.addEventListener("click", async () => {
        await installExtension(cur);
        catalog = await fetchStoreCatalog();
        toast(`Installed “${cur.name}”!`);
        paintModal(m);
        draw();
      });
      $("#ed-uninst", m.root)?.addEventListener("click", async () => {
        if (!(await confirmBox(`Uninstall “${cur.name}”?`, "It will be removed from your Kitsune setup.", "Uninstall"))) return;
        await uninstallExtension(cur);
        catalog = await fetchStoreCatalog();
        toast(`Uninstalled “${cur.name}”.`);
        paintModal(m);
        draw();
      });
      $("#ed-launch", m.root)?.addEventListener("click", () => launchMiniApp(cur));
      $("#ed-pin", m.root)?.addEventListener("click", () => { m.close(); pinMiniAppWidget(cur); });
      $("#ed-edit", m.root)?.addEventListener("click", () => { m.close(); location.hash = `store/submit/${encodeURIComponent(cur.id)}`; });
      $("#ed-del", m.root)?.addEventListener("click", async () => {
        if (!(await confirmBox(`Remove “${cur.name}” from the App Store?`, "This deletes the community submission from the store.", "Remove"))) return;
        await deleteExtensionFromStore(cur.id);
        catalog = await fetchStoreCatalog();
        m.close();
        toast(`Removed “${cur.name}” from the App Store.`);
        draw();
      });
      $("#ed-apply", m.root)?.addEventListener("click", async () => { await applyThemeExtension(cur); toast(`Applied “${cur.name}”.`); });
      $("#ed-prev", m.root)?.addEventListener("click", () => { injectThemeStyle(cur.code, cur.themeConfig?.mode || "dark"); toast(`Previewing “${cur.name}”.`); });
      $("#ed-export", m.root)?.addEventListener("click", () => {
        const blob = new Blob([JSON.stringify(cur, null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `${cur.id}.kitsune-ext.json`;
        document.body.append(a);
        a.click();
        a.remove();
      });
      $("#ed-rev-form", m.root)?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const rating = Number($("#ed-rev-rate", m.root).value);
        const author = $("#ed-rev-name", m.root).value.trim() || "Reader";
        const comment = $("#ed-rev-text", m.root).value.trim();
        if (!comment) return;
        try {
          await submitReviewToStore(cur.id, { author, rating, comment });
          catalog = await fetchStoreCatalog();
          toast("Review posted!");
          paintModal(m);
          draw();
        } catch (err) {
          toast(err.message || "Couldn't post review.");
        }
      });
    };

    const m = modal({
      title: ext.name,
      wide: true,
      body: `<div class="ext-detail-wrap"></div>`,
      actions: `<button class="btn" type="button" data-close>Close</button>`,
    });
    paintModal(m);
  };

  draw();
  return null;
}

// ==================== EXTENSION SUBMISSION STUDIO ====================
async function renderSubmitStudio(view, editId = null) {
  let editing = null;
  if (editId) {
    const all = await fetchStoreCatalog();
    editing = all.find((x) => x.id === editId && x.community) || null;
  }
  setCrumbs([["App Store", "store"], [editing ? `Edit ${editing.name}` : "Submit Extension", "store/submit"]]);

  let kind = editing?.kind || "app";
  const applyTemplate = (k) => {
    const t = SUBMISSION_TEMPLATES[k];
    $("#sub-name", view).value = t.name;
    $("#sub-tagline", view).value = t.tagline;
    $("#sub-desc", view).value = t.description;
    $("#sub-tags", view).value = t.tags;
    $("#sub-accent", view).value = t.accent;
    $("#sub-icon", view).value = t.icon;
    $("#sub-code", view).value = t.code;
    if (k === "source") {
      $("#sub-src-type", view).value = t.sourceType || "feed";
      $("#sub-src-url", view).value = t.sourceUrl || "";
    }
    if (k === "theme") {
      $("#sub-thm-mode", view).value = t.themeMode || "dark";
    }
    paintGutter();
  };

  view.innerHTML = `<div class="ext-page">
    <header class="ext-studio-head">
      <div>
        <a class="btn btn-sm" href="#store">${icon("back")}Back to App Store</a>
        <h1>Submit an Extension</h1>
        <p class="muted">Build a Mini-App, Userscript, Userstyle, Content Source, or Kitsune Theme—test it live, then publish it to the App Store.</p>
      </div>
      <div class="ext-studio-head-actions">
        <button class="btn" type="button" id="sub-load-tpl">${icon("spark")}Load Starter Template</button>
      </div>
    </header>

    <form id="sub-form" class="ext-studio-form">
      <div class="ext-kind-picker" role="radiogroup" aria-label="Extension type">
        ${Object.entries(KIND_META).map(([k, info]) => `<button type="button" class="ext-kind-card${k === kind ? " on" : ""}" data-kind="${k}">
          ${icon(info.icon)}
          <strong>${esc(info.label)}</strong>
          <small>${esc(info.desc)}</small>
        </button>`).join("")}
      </div>

      <div class="ext-form-grid">
        <label>Extension Name *
          <input class="field" id="sub-name" required minlength="2" maxlength="80" placeholder="e.g. Manga Panel Slicer">
        </label>
        <label>Author
          <input class="field" id="sub-author" maxlength="60" placeholder="Your name or handle">
        </label>
        <label>Version
          <input class="field" id="sub-version" value="1.0.0" maxlength="20">
        </label>
        <label>Tags (comma-separated)
          <input class="field" id="sub-tags" placeholder="reader, productivity, dark">
        </label>
        <label>Icon
          <select class="field" id="sub-icon">
            ${ICON_CHOICES.map((ic) => `<option value="${ic}">${ic}</option>`).join("")}
          </select>
        </label>
        <label>Accent Color
          <input class="field" id="sub-accent" type="color" value="#f2a03f" style="height:40px;padding:4px">
        </label>
      </div>

      <label>Short Tagline *
        <input class="field" id="sub-tagline" required maxlength="140" placeholder="One-line summary shown on App Store cards">
      </label>

      <label>Full Description
        <textarea class="field" id="sub-desc" rows="3" maxlength="4000" placeholder="Explain what your extension does and how to use it…"></textarea>
      </label>

      <div id="sub-source-fields" class="ext-sub-extra" hidden>
        <div class="ext-form-grid">
          <label>Source Type
            <select class="field" id="sub-src-type">
              <option value="feed">RSS / Atom Feed</option>
              <option value="opds">OPDS Catalog</option>
              <option value="iiif">IIIF Collection</option>
              <option value="text">Readable Text URL</option>
            </select>
          </label>
          <label>Feed / Catalog URL
            <input class="field" id="sub-src-url" type="url" placeholder="https://example.com/feed.xml">
          </label>
        </div>
      </div>

      <div id="sub-theme-fields" class="ext-sub-extra" hidden>
        <label>Base Color Mode
          <select class="field" id="sub-thm-mode">
            <option value="dark">Dark Mode</option>
            <option value="light">Light Mode</option>
          </select>
        </label>
      </div>

      <div class="ext-editor-wrap">
        <div class="ext-editor-bar">
          <strong id="sub-code-label">Extension Code (HTML / CSS / JS)</strong>
          <div style="display:flex;gap:8px">
            <button class="btn btn-sm" type="button" id="sub-test">${icon("play")}Test Run / Preview</button>
          </div>
        </div>
        <div class="us-ed">
          <div class="us-gutter" id="sub-gut" aria-hidden="true">1</div>
          <textarea id="sub-code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Extension code"></textarea>
        </div>
      </div>

      <div class="ext-studio-submit-bar">
        <label class="check"><input type="checkbox" id="sub-auto-install" checked> Also install immediately for me</label>
        <button class="btn btn-accent" type="submit" id="sub-publish">${icon("upload")}Publish to App Store</button>
      </div>
    </form>
  </div>`;

  const ta = $("#sub-code", view);
  const gut = $("#sub-gut", view);
  const paintGutter = () => {
    const n = ta.value.split("\n").length;
    gut.textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n");
    gut.scrollTop = ta.scrollTop;
  };
  ta.addEventListener("input", debounce(paintGutter, 80));
  ta.addEventListener("scroll", () => { gut.scrollTop = ta.scrollTop; });
  ta.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const s = ta.selectionStart;
      ta.setRangeText("  ", s, ta.selectionEnd, "end");
      paintGutter();
    }
  });

  const syncKindUI = () => {
    view.querySelectorAll("[data-kind]").forEach((b) => b.classList.toggle("on", b.dataset.kind === kind));
    $("#sub-source-fields", view).hidden = kind !== "source";
    $("#sub-theme-fields", view).hidden = kind !== "theme";
    $("#sub-code-label", view).textContent = {
      app: "Mini-App HTML / CSS / JS (runs in sandboxed iframe)",
      userscript: "Userscript (==UserScript== format)",
      userstyle: "Userstyle CSS (==UserStyle== format)",
      source: "Source JSON Config",
      theme: "Kitsune UI Theme CSS",
    }[kind];
  };

  view.querySelectorAll("[data-kind]").forEach((btn) => {
    btn.onclick = () => {
      kind = btn.dataset.kind;
      syncKindUI();
      applyTemplate(kind);
    };
  });

  $("#sub-load-tpl", view).onclick = () => {
    applyTemplate(kind);
    toast(`Loaded ${KIND_META[kind].label} starter template.`);
  };

  const syncSourceJson = () => {
    if (kind !== "source") return;
    const obj = {
      type: $("#sub-src-type", view).value,
      name: $("#sub-name", view).value.trim() || "My Custom Source",
      url: $("#sub-src-url", view).value.trim() || "https://example.com/feed.xml",
    };
    ta.value = JSON.stringify(obj, null, 2);
    paintGutter();
  };
  $("#sub-src-type", view).onchange = syncSourceJson;
  $("#sub-src-url", view).oninput = debounce(syncSourceJson, 120);

  $("#sub-test", view).onclick = () => {
    const code = ta.value;
    const name = $("#sub-name", view).value.trim() || "Preview";
    if (kind === "app") {
      launchMiniApp({ id: "preview", name, version: $("#sub-version", view).value || "1.0.0", author: $("#sub-author", view).value || "You", icon: $("#sub-icon", view).value, code });
    } else if (kind === "theme") {
      injectThemeStyle(code, $("#sub-thm-mode", view).value);
      toast("Live theme preview applied!");
    } else if (kind === "userscript") {
      const meta = parseMeta(code);
      if (!meta.name) return toast("Userscript needs a ==UserScript== header with @name.");
      try { new Function(code); toast(`Syntax OK! Matches: ${[...meta.match, ...meta.include].join(", ") || "*://*/*"}`); }
      catch (err) { toast(`Syntax error: ${err.message}`); }
    } else if (kind === "source") {
      try { const j = JSON.parse(code); toast(`Valid Source JSON (${j.type || "?"}: ${j.url || j.searchUrl || "?"})`); }
      catch (err) { toast(`Invalid JSON: ${err.message}`); }
    } else {
      toast("CSS Userstyle ready!");
    }
  };

  $("#sub-form", view).onsubmit = async (e) => {
    e.preventDefault();
    const btn = $("#sub-publish", view);
    btn.disabled = true;
    try {
      const name = $("#sub-name", view).value.trim();
      const tagline = $("#sub-tagline", view).value.trim();
      const description = $("#sub-desc", view).value.trim();
      const author = $("#sub-author", view).value.trim() || "Community Maker";
      const version = $("#sub-version", view).value.trim() || "1.0.0";
      const iconName = $("#sub-icon", view).value;
      const accent = $("#sub-accent", view).value;
      const tags = $("#sub-tags", view).value.split(",").map((s) => s.trim()).filter(Boolean);
      const code = ta.value;

      let sourceConfig = null;
      if (kind === "source") {
        try { sourceConfig = JSON.parse(code); } catch { throw new Error("Source JSON config is invalid."); }
      }
      const themeConfig = kind === "theme" ? { mode: $("#sub-thm-mode", view).value, accent } : null;

      const saved = await submitExtensionToStore({
        ...(editing ? { id: editing.id } : {}),
        kind,
        name,
        tagline,
        description,
        author,
        version,
        icon: iconName,
        accent,
        tags,
        code,
        sourceConfig,
        themeConfig,
      });

      if ($("#sub-auto-install", view).checked) {
        await installExtension(saved);
      }
      toast(`Published “${saved.name}” to the Kitsune App Store!`);
      location.hash = "store";
    } catch (err) {
      toast(err.message || "Failed to publish extension.");
    } finally {
      btn.disabled = false;
    }
  };

  syncKindUI();
  if (editing) {
    $("#sub-name", view).value = editing.name || "";
    $("#sub-author", view).value = editing.author || "";
    $("#sub-version", view).value = editing.version || "1.0.0";
    $("#sub-tagline", view).value = editing.tagline || "";
    $("#sub-desc", view).value = editing.description || "";
    $("#sub-tags", view).value = (editing.tags || []).join(", ");
    $("#sub-accent", view).value = editing.accent || "#f2a03f";
    $("#sub-icon", view).value = editing.icon || "spark";
    $("#sub-code", view).value = editing.code || "";
    if (editing.kind === "source" && editing.sourceConfig) {
      $("#sub-src-type", view).value = editing.sourceConfig.type || "feed";
      $("#sub-src-url", view).value = editing.sourceConfig.url || "";
    }
    if (editing.kind === "theme" && editing.themeConfig) {
      $("#sub-thm-mode", view).value = editing.themeConfig.mode || "dark";
    }
    paintGutter();
  } else {
    applyTemplate(kind);
  }
  void kvGet;
  return null;
}
