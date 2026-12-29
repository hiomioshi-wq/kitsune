import { RABBIT_HOLES, ERAS, CATEGORIES } from './data.js';

const STORAGE = {
  theme: 'warren-color-scheme',
  saved: 'warren-saved-ids',
  explored: 'warren-explored-ids',
};

const readJsonSet = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
};

const writeJsonSet = (key, set) => {
  try {
    localStorage.setItem(key, JSON.stringify([...set]));
  } catch {}
};

const state = {
  era: 'All',
  category: 'All',
  sort: 'curated',
  query: '',
  saved: readJsonSet(STORAGE.saved),
  explored: readJsonSet(STORAGE.explored),
  currentId: null,
  trail: [],
};

const byId = new Map(RABBIT_HOLES.map((item) => [item.id, item]));
const totalTrails = Math.round(
  RABBIT_HOLES.reduce((acc, item) => acc + item.connections.length, 0) / 2
);

// DOM refs
const els = {
  searchInput: document.getElementById('searchInput'),
  eraFilters: document.getElementById('eraFilters'),
  categoryFilter: document.getElementById('categoryFilter'),
  sortSelect: document.getElementById('sortSelect'),
  cardsGrid: document.getElementById('cardsGrid'),
  resultsCount: document.getElementById('resultsCount'),
  resetFiltersBtn: document.getElementById('resetFiltersBtn'),
  emptyState: document.getElementById('emptyState'),
  emptyResetBtn: document.getElementById('emptyResetBtn'),
  featuredSlot: document.getElementById('featuredSlot'),
  randomBtn: document.getElementById('randomBtn'),
  savedBtn: document.getElementById('savedBtn'),
  savedCount: document.getElementById('savedCount'),
  themeToggle: document.getElementById('themeToggle'),
  statCount: document.getElementById('statCount'),
  statExplored: document.getElementById('statExplored'),
  statTrails: document.getElementById('statTrails'),
  dossierDialog: document.getElementById('dossierDialog'),
  dossierTrail: document.getElementById('dossierTrail'),
  dossierBody: document.getElementById('dossierBody'),
  prevDossierBtn: document.getElementById('prevDossierBtn'),
  nextDossierBtn: document.getElementById('nextDossierBtn'),
  closeDossierBtn: document.getElementById('closeDossierBtn'),
  savedDialog: document.getElementById('savedDialog'),
  savedList: document.getElementById('savedList'),
  closeSavedBtn: document.getElementById('closeSavedBtn'),
  toast: document.getElementById('toast'),
};

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderDepthDots(depth) {
  let dots = '';
  for (let i = 1; i <= 5; i += 1) {
    dots += `<span class="depth-dot${i <= depth ? ' is-filled' : ''}" aria-hidden="true"></span>`;
  }
  return `<span class="depth-meter" title="Rabbit hole depth: ${depth} of 5">
    <span class="depth-dots">${dots}</span>
    <span>${depth}/5</span>
  </span>`;
}

function bookmarkIconSvg() {
  return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
    <path d="M5 3.5h10a1 1 0 0 1 1 1v12.5l-6-3.5-6 3.5V4.5a1 1 0 0 1 1-1z" stroke-linejoin="round" />
  </svg>`;
}

let toastTimer;
function showToast(message) {
  clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.hidden = false;
  toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 2200);
}

// Theme toggle following modern-web-guidance dark-mode-toggle
function applyThemeMeta(value) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.content = value ?? 'light dark';
}

function toggleTheme() {
  const systemDark = matchMedia('(prefers-color-scheme: dark)').matches;
  let stored = null;
  try {
    stored = localStorage.getItem(STORAGE.theme);
  } catch {}
  const currentIsDark = stored ? stored === 'dark' : systemDark;
  const target = currentIsDark ? 'light' : 'dark';
  const systemTarget = systemDark ? 'dark' : 'light';

  try {
    if (target === systemTarget) {
      localStorage.removeItem(STORAGE.theme);
      applyThemeMeta('light dark');
    } else {
      localStorage.setItem(STORAGE.theme, target);
      applyThemeMeta(target);
    }
  } catch {
    applyThemeMeta(target);
  }
}

window.addEventListener('storage', (event) => {
  if (event.key === STORAGE.theme) {
    applyThemeMeta(event.newValue ?? 'light dark');
  }
});

// Top-layer dialog close fallback (Firefox / Safari smooth exit)
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

async function closeTopLayer(dialog) {
  if (!dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }
  dialog.close();
}

function wireDialogFallbacks(dialog) {
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeTopLayer(dialog);
  });

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) {
        closeTopLayer(dialog);
      }
    });
  }
}

function getFilteredList() {
  const q = state.query.trim().toLowerCase();
  const list = RABBIT_HOLES.filter((item) => {
    if (state.era !== 'All' && item.era !== state.era) return false;
    if (state.category !== 'All' && item.category !== state.category) return false;
    if (q) {
      const haystack = [
        item.title,
        item.hook,
        item.summary,
        item.location,
        item.year,
        item.era,
        item.category,
        item.catalog,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  switch (state.sort) {
    case 'depth-desc':
      return list.sort((a, b) => b.depth - a.depth || a.sortYear - b.sortYear);
    case 'chrono-asc':
      return list.sort((a, b) => a.sortYear - b.sortYear);
    case 'chrono-desc':
      return list.sort((a, b) => b.sortYear - a.sortYear);
    case 'read-asc':
      return list.sort((a, b) => a.readMinutes - b.readMinutes || b.depth - a.depth);
    default:
      return list;
  }
}

function updateStats() {
  els.statCount.textContent = RABBIT_HOLES.length;
  els.statExplored.textContent = state.explored.size;
  els.statTrails.textContent = totalTrails;
  const savedSize = state.saved.size;
  els.savedCount.textContent = savedSize;
  els.savedCount.hidden = savedSize === 0;
}

function renderFilters() {
  els.eraFilters.innerHTML = ERAS.map(
    (era) =>
      `<button type="button" class="pill" data-era="${escapeHtml(era)}" aria-pressed="${
        state.era === era
      }">${escapeHtml(era === 'All' ? 'All Eras' : era)}</button>`
  ).join('');

  els.categoryFilter.innerHTML = CATEGORIES.map(
    (cat) =>
      `<option value="${escapeHtml(cat)}">${escapeHtml(
        cat === 'All' ? 'All Categories' : cat
      )}</option>`
  ).join('');
  els.categoryFilter.value = state.category;
}

function renderFeatured() {
  // Deterministic daily spotlight so it feels curated on every visit
  const dayIndex = Math.floor(Date.now() / 86_400_000) % RABBIT_HOLES.length;
  const featured = RABBIT_HOLES[dayIndex];
  els.featuredSlot.innerHTML = `
    <div class="featured-meta">
      <span class="eyebrow" style="margin:0">Spotlight · ${escapeHtml(featured.catalog)}</span>
      <span class="stamp">${escapeHtml(featured.era)}</span>
    </div>
    <h2>${escapeHtml(featured.title)}</h2>
    <p class="featured-hook">${escapeHtml(featured.hook)}</p>
    <div class="featured-footer">
      ${renderDepthDots(featured.depth)}
      <button type="button" class="btn btn-primary" data-open-id="${escapeHtml(featured.id)}">
        Open dossier →
      </button>
    </div>
  `;
}

function renderCards() {
  const list = getFilteredList();
  const hasFilters = state.era !== 'All' || state.category !== 'All' || state.query.trim() !== '';

  els.resultsCount.textContent = `Showing ${list.length} of ${RABBIT_HOLES.length} dossiers`;
  els.resetFiltersBtn.hidden = !hasFilters;

  if (list.length === 0) {
    els.cardsGrid.innerHTML = '';
    els.emptyState.hidden = false;
    return;
  }

  els.emptyState.hidden = true;
  els.cardsGrid.innerHTML = list
    .map((item) => {
      const isSaved = state.saved.has(item.id);
      const isExplored = state.explored.has(item.id);
      return `
      <article class="hole-card${isExplored ? ' is-explored' : ''}">
        <div class="card-header">
          <span class="catalog-tag">${escapeHtml(item.catalog)} · ${escapeHtml(item.year)}</span>
          <div class="card-badges">
            ${isExplored ? '<span class="stamp stamp-explored">Read</span>' : ''}
            <span class="stamp">${escapeHtml(item.category)}</span>
          </div>
        </div>

        <h3 class="card-title">
          <button type="button" class="card-title-btn" data-open-id="${escapeHtml(item.id)}">
            ${escapeHtml(item.title)}
          </button>
        </h3>

        <div class="card-submeta">
          <span>${escapeHtml(item.location)}</span>
          <span>${item.readMinutes} min</span>
        </div>

        <p class="card-hook">${escapeHtml(item.hook)}</p>

        <div class="card-footer">
          ${renderDepthDots(item.depth)}
          <button
            type="button"
            class="bookmark-btn"
            data-toggle-save="${escapeHtml(item.id)}"
            aria-pressed="${isSaved}"
            aria-label="${isSaved ? 'Remove from queue' : 'Save to reading queue'}: ${escapeHtml(item.title)}"
            title="${isSaved ? 'Saved in queue' : 'Save to queue'}"
          >
            ${bookmarkIconSvg()}
          </button>
        </div>
      </article>`;
    })
    .join('');
}

function toggleSave(id) {
  const item = byId.get(id);
  if (!item) return;
  if (state.saved.has(id)) {
    state.saved.delete(id);
    showToast(`Removed "${item.title}" from queue`);
  } else {
    state.saved.add(id);
    showToast(`Saved "${item.title}" to queue`);
  }
  writeJsonSet(STORAGE.saved, state.saved);
  updateStats();
  renderCards();
  if (els.savedDialog.open) renderSavedList();
  if (els.dossierDialog.open && state.currentId === id) renderDossierBody(item);
}

function statusTone(status) {
  const s = status.toLowerCase();
  if (s.includes('verified')) return 'verified';
  if (s.includes('unsolved')) return 'unsolved';
  return 'default';
}

function renderTrail() {
  if (state.trail.length <= 1) {
    els.dossierTrail.innerHTML = '<span>Start of trail</span>';
    return;
  }
  els.dossierTrail.innerHTML = state.trail
    .map((id, idx) => {
      const item = byId.get(id);
      if (!item) return '';
      const isLast = idx === state.trail.length - 1;
      const sep = idx > 0 ? '<span aria-hidden="true">→</span>' : '';
      return `${sep}<button type="button" class="trail-crumb${
        isLast ? ' is-current' : ''
      }" data-trail-index="${idx}" ${isLast ? 'aria-current="page"' : ''}>${escapeHtml(
        item.catalog
      )}</button>`;
    })
    .join('');
}

function renderDossierBody(item) {
  const isSaved = state.saved.has(item.id);
  const connected = item.connections.map((cid) => byId.get(cid)).filter(Boolean);

  els.dossierBody.innerHTML = `
    <div class="dossier-meta-row">
      <span class="catalog-tag">${escapeHtml(item.catalog)}</span>
      <span class="stamp">${escapeHtml(item.category)}</span>
      <span class="mono-meta">${escapeHtml(item.year)} · ${escapeHtml(item.location)}</span>
      ${renderDepthDots(item.depth)}
    </div>

    <h1 id="dossierTitle">${escapeHtml(item.title)}</h1>
    <p class="dossier-lead-hook">${escapeHtml(item.hook)}</p>

    <div class="dossier-actions-row">
      <button type="button" class="btn ${isSaved ? 'btn-primary' : 'btn-outline'}" data-toggle-save="${escapeHtml(item.id)}">
        ${bookmarkIconSvg()}
        <span>${isSaved ? 'Saved in Queue' : 'Save to Queue'}</span>
      </button>
      <button type="button" class="btn btn-outline" data-copy-link="${escapeHtml(item.id)}">
        Copy trail link
      </button>
      <span class="mono-meta">${escapeHtml(item.depthLabel)} · ${item.readMinutes} min read</span>
    </div>

    <p class="dossier-summary">${escapeHtml(item.summary)}</p>

    <aside class="callout-weird">
      <strong>Why it’s a rabbit hole</strong>
      <p>${escapeHtml(item.whyWeird)}</p>
    </aside>

    <section class="dossier-section">
      <h2>How it escalated</h2>
      <ol class="timeline">
        ${item.timeline
          .map(
            (step) => `
          <li>
            <span class="timeline-when">${escapeHtml(step.when)}</span>
            <p class="timeline-what">${escapeHtml(step.what)}</p>
          </li>`
          )
          .join('')}
      </ol>
    </section>

    <section class="dossier-section">
      <h2>Theories & Explanations</h2>
      <div class="theories-list">
        ${item.theories
          .map(
            (t) => `
          <div class="theory-card">
            <div class="theory-head">
              <h3>${escapeHtml(t.label)}</h3>
              <span class="theory-status" data-tone="${statusTone(t.status)}">${escapeHtml(t.status)}</span>
            </div>
            <p>${escapeHtml(t.detail)}</p>
          </div>`
          )
          .join('')}
      </div>
    </section>

    ${
      connected.length
        ? `<section class="dossier-section">
            <h2>Follow a connected rabbit hole</h2>
            <div class="connections-grid">
              ${connected
                .map(
                  (c) => `
                <button type="button" class="connection-btn" data-jump-id="${escapeHtml(c.id)}">
                  <small>${escapeHtml(c.catalog)} · ${escapeHtml(c.year)}</small>
                  <strong>${escapeHtml(c.title)} →</strong>
                </button>`
                )
                .join('')}
            </div>
          </section>`
        : ''
    }

    <section class="dossier-section">
      <h2>Further reading</h2>
      <div class="source-links">
        ${item.links
          .map(
            (link) =>
              `<a class="source-link" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)} ↗</a>`
          )
          .join('')}
      </div>
    </section>
  `;
}

function openDossier(id, { fromTrail = false, resetTrail = false } = {}) {
  const item = byId.get(id);
  if (!item) return;

  state.currentId = id;
  if (resetTrail) {
    state.trail = [id];
  } else if (!fromTrail) {
    if (state.trail[state.trail.length - 1] !== id) {
      state.trail.push(id);
    }
  }

  state.explored.add(id);
  writeJsonSet(STORAGE.explored, state.explored);
  updateStats();
  renderCards();
  renderTrail();
  renderDossierBody(item);

  history.replaceState(null, '', `#${encodeURIComponent(id)}`);
  if (!els.dossierDialog.open) {
    els.dossierDialog.showModal();
  }
  els.dossierBody.scrollTop = 0;
}

function stepDossier(delta) {
  const list = getFilteredList();
  const pool = list.length > 0 ? list : RABBIT_HOLES;
  const idx = pool.findIndex((i) => i.id === state.currentId);
  const nextIdx = (idx + delta + pool.length) % pool.length;
  openDossier(pool[nextIdx].id, { resetTrail: true });
}

function renderSavedList() {
  const items = [...state.saved].map((id) => byId.get(id)).filter(Boolean);
  if (items.length === 0) {
    els.savedList.innerHTML = `
      <p class="mono-meta" style="padding: 1.5rem 0; text-align:center;">
        No dossiers saved yet. Bookmark any card to build your 3 AM reading queue.
      </p>`;
    return;
  }

  els.savedList.innerHTML = items
    .map(
      (item) => `
      <div class="saved-item">
        <button type="button" class="saved-item-open" data-saved-open="${escapeHtml(item.id)}">
          <small>${escapeHtml(item.catalog)} · ${escapeHtml(item.year)} · ${item.depth}/5 depth</small>
          <strong>${escapeHtml(item.title)}</strong>
        </button>
        <button type="button" class="btn btn-icon" data-toggle-save="${escapeHtml(item.id)}" aria-label="Remove ${escapeHtml(item.title)} from queue" title="Remove">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M5 5l10 10M15 5L5 15" stroke-linecap="round" />
          </svg>
        </button>
      </div>`
    )
    .join('');
}

function resetFilters() {
  state.era = 'All';
  state.category = 'All';
  state.sort = 'curated';
  state.query = '';
  els.searchInput.value = '';
  els.sortSelect.value = 'curated';
  renderFilters();
  renderCards();
}

// Event Listeners
els.searchInput.addEventListener('input', () => {
  state.query = els.searchInput.value;
  renderCards();
});

els.eraFilters.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-era]');
  if (!btn) return;
  state.era = btn.dataset.era;
  for (const pill of els.eraFilters.querySelectorAll('.pill')) {
    pill.setAttribute('aria-pressed', String(pill === btn));
  }
  renderCards();
});

els.categoryFilter.addEventListener('change', () => {
  state.category = els.categoryFilter.value;
  renderCards();
});

els.sortSelect.addEventListener('change', () => {
  state.sort = els.sortSelect.value;
  renderCards();
});

els.resetFiltersBtn.addEventListener('click', resetFilters);
els.emptyResetBtn.addEventListener('click', resetFilters);

els.randomBtn.addEventListener('click', () => {
  const pick = RABBIT_HOLES[Math.floor(Math.random() * RABBIT_HOLES.length)];
  openDossier(pick.id, { resetTrail: true });
});

els.savedBtn.addEventListener('click', () => {
  renderSavedList();
  els.savedDialog.showModal();
});

els.closeSavedBtn.addEventListener('click', () => closeTopLayer(els.savedDialog));
els.closeDossierBtn.addEventListener('click', () => closeTopLayer(els.dossierDialog));
els.prevDossierBtn.addEventListener('click', () => stepDossier(-1));
els.nextDossierBtn.addEventListener('click', () => stepDossier(1));
els.themeToggle.addEventListener('click', toggleTheme);

// Delegated clicks for cards, featured spotlight, and modals
document.addEventListener('click', (event) => {
  const saveBtn = event.target.closest('[data-toggle-save]');
  if (saveBtn) {
    event.stopPropagation();
    toggleSave(saveBtn.dataset.toggleSave);
    return;
  }

  const openBtn = event.target.closest('[data-open-id]');
  if (openBtn) {
    openDossier(openBtn.dataset.openId, { resetTrail: true });
    return;
  }

  const jumpBtn = event.target.closest('[data-jump-id]');
  if (jumpBtn) {
    openDossier(jumpBtn.dataset.jumpId);
    return;
  }

  const savedOpen = event.target.closest('[data-saved-open]');
  if (savedOpen) {
    closeTopLayer(els.savedDialog);
    openDossier(savedOpen.dataset.savedOpen, { resetTrail: true });
    return;
  }

  const crumb = event.target.closest('[data-trail-index]');
  if (crumb) {
    const idx = Number(crumb.dataset.trailIndex);
    if (Number.isInteger(idx) && idx >= 0 && idx < state.trail.length - 1) {
      state.trail = state.trail.slice(0, idx + 1);
      openDossier(state.trail[idx], { fromTrail: true });
    }
    return;
  }

  const copyBtn = event.target.closest('[data-copy-link]');
  if (copyBtn) {
    const url = `${location.origin}${location.pathname}#${encodeURIComponent(copyBtn.dataset.copyLink)}`;
    navigator.clipboard?.writeText(url).then(
      () => showToast('Link copied to clipboard'),
      () => showToast('Could not copy link')
    );
  }
});

els.dossierDialog.addEventListener('close', () => {
  if (location.hash) {
    history.replaceState(null, '', location.pathname + location.search);
  }
});

// Keyboard shortcuts
document.addEventListener('keydown', (event) => {
  const inInput =
    document.activeElement instanceof HTMLInputElement ||
    document.activeElement instanceof HTMLTextAreaElement ||
    document.activeElement instanceof HTMLSelectElement;

  if (event.key === '/' && !inInput && !els.dossierDialog.open && !els.savedDialog.open) {
    event.preventDefault();
    els.searchInput.focus();
    return;
  }

  if (els.dossierDialog.open) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepDossier(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepDossier(1);
    }
  }
});

// Init
wireDialogFallbacks(els.dossierDialog);
wireDialogFallbacks(els.savedDialog);
renderFilters();
renderFeatured();
updateStats();
renderCards();

// Deep-link support (#voynich-manuscript)
const initialHash = decodeURIComponent(location.hash.replace(/^#/, ''));
if (initialHash && byId.has(initialHash)) {
  openDossier(initialHash, { resetTrail: true });
}
