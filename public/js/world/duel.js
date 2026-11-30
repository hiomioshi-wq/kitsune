// Lantern Cards screens: hub, deck builder, packs, and the match board. Rules live in cardcore.js.
import {
  EXTRA_CARDS, COMMONS, SIGNATURES, STARTER, DECK, PACK_COST, GRAND_PACK_COST,
  NPC_CARD, LANTERNS, DECK_PRESETS, BOONS, card, newMatch, mulligan, basePower, laneTotal,
  projectedCardPower, projectedLaneTotal, powerBreakdown, initiative, limit,
  energyLeft, canPlay, queuePlay, unqueue, endTurn, revealNext, buildDeck,
  autoDeck, skillFor, randomCommon, fxMeta, cardRarity,
} from "./cardcore.js";

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ICON = {
  cub: "🦊", moth: "🦋", sparrow: "🐦", wick: "🕯️", pebble: "🪨", frog: "🐸",
  heron: "🪿", courier: "✉️", lamplighter: "🏮", thief: "🧤", sapling: "🌱",
  twins: "📄", badger: "🦡", choir: "🎶", snowfall: "❄️", lastbus: "🚌",
  stag: "🦌", bonfire: "🔥", owl: "🦉", bear: "🐻", avalanche: "🏔️", dragon: "🐉",
  bell: "🔔", gargoyle_c: "🗿", cupcake_c: "🧁", crowbar_c: "🛠️", geyser: "♨️",
  leviathan_c: "🐋", seventhbell_c: "🛎️", malakor_c: "🦌", draft_c: "🌬️",
  trunk19_c: "🧳", chesney_c: "🫖", almanac_c: "📘", holdqueue_c: "☎️",
  frostlily_c: "🪷", token: "🦊",
};
const CARD_NPC = Object.fromEntries(Object.entries(NPC_CARD).map(([n, c]) => [c, n]));
const TIERS = ["Neighbour", "Regular", "Sharp", "Veteran", "Legend"];
const ANTE_COST = 20;
const BOUNTY_BONUS = 40;

export const tierOf = (id) => {
  const i = SIGNATURES.findIndex((c) => c.id === NPC_CARD[id]);
  return i < 7 ? 0 : i < 14 ? 1 : i < 21 ? 2 : i < 29 ? 3 : 4;
};
const today = () => new Date().toDateString();

function dailyBountyId(ppl) {
  const s = today();
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ppl[(h >>> 0) % ppl.length];
}

export function ensureCards(s) {
  const c = (s.cards ||= {});
  if (!c.own) {
    c.own = {};
    for (const id of STARTER) c.own[id] = (c.own[id] || 0) + 1;
  }
  if (!Array.isArray(c.deck)) c.deck = [...STARTER];
  if (!Array.isArray(c.decks) || c.decks.length < 3) {
    c.decks = [
      { name: "Main Deck", cards: [...c.deck] },
      { name: "Deck 2", cards: [] },
      { name: "Deck 3", cards: [] },
    ];
  }
  c.activeDeck ??= 0;
  c.decks[c.activeDeck].cards = [...c.deck];
  c.wins ||= {};
  c.played ||= 0;
  c.won ||= 0;
  c.streak ||= 0;
  c.bestStreak ||= 0;
  if (c.day?.d !== today()) c.day = { d: today(), ids: {}, bounty: 0 };
  return c;
}

export function mountCards(host, api, startFoe) {
  const c = ensureCards(api.state);
  let view = "hub";
  let match = null;
  let timer = 0;
  let pack = null;
  let msg = "";
  let alive = true;
  let lastFoe = startFoe || null;
  let gauntlet = null; // { stage: 0..2, foes: [id1,id2,id3], boon: "", boonChoices: [...] }

  // Hub UI filters
  let hubSearch = "";
  let hubFilter = "all";
  let showGuide = false;

  // Deck UI filters
  let deckSearch = "";
  let deckFilter = "all";
  let deckCost = "all";

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const delay = calm ? 150 : 480;
  const art = (d) => {
    const n = CARD_NPC[d.id];
    return n ? api.face(n) : `<em>${ICON[d.id] || "🏮"}</em>`;
  };
  const nameOf = (id) => api.people.find((p) => p.id === id)?.n[2] || id;
  const isDeckValid = (list = c.deck) =>
    list.length === DECK && list.every((id) => card(id) && list.filter((x) => x === id).length <= Math.min(2, c.own[id] || 0));

  const face = (d, pow, attrs = "", cls = "", opts = {}) => {
    const meta = fxMeta(d);
    const rar = cardRarity(d);
    const powCls = pow > d.power ? " up" : pow < d.power ? " down" : "";
    const tagHtml = opts.noTag ? "" : `<span class="lc-tag lc-t-${meta.tone}">${meta.tag}</span>`;
    const keyHtml = opts.key ? `<kbd>${opts.key}</kbd>` : "";
    return `<button type="button" class="lc-card lc-${d.kind} lc-r-${rar} ${cls}" ${attrs} title="${esc(d.name)}${d.text ? ": " + esc(d.text) : ""}">
      <i class="lc-cost">${d.cost}</i>
      <b class="lc-pow${powCls}">${pow}</b>
      ${keyHtml}
      <span class="lc-art">${art(d)}</span>
      ${tagHtml}
      <span class="lc-nm">${esc(d.name)}</span>
    </button>`;
  };

  const top = (title, back = true, extra = "") => `
    <header class="lc-top">
      ${back ? `<button class="btn" type="button" data-a="hub">← Back</button>` : `<button class="btn" type="button" data-a="leave">← World <kbd>Esc</kbd></button>`}
      <h2>${esc(title)}</h2>
      ${extra}
      <span class="lc-mon">🪙 ${api.mon()} mon</span>
    </header>`;

  function hub() {
    const ppl = SIGNATURES.map((d) => CARD_NPC[d.id]);
    const beat = ppl.filter((id) => c.wins[id]).length;
    const allCollectible = [...COMMONS, ...SIGNATURES, ...EXTRA_CARDS];
    const ownedUnique = allCollectible.filter((d) => c.own[d.id] > 0).length;
    const bounty = dailyBountyId(ppl);
    const bountyCard = card(NPC_CARD[bounty]);
    const bountyDone = !!c.day.bounty;
    const q = hubSearch.trim().toLowerCase();

    const filtered = ppl.filter((id) => {
      if (hubFilter === "unbeaten" && c.wins[id]) return false;
      if (hubFilter === "bonus" && c.day.ids[id]) return false;
      if (hubFilter === "mastered" && (c.wins[id] || 0) < 2) return false;
      if (q) {
        const nm = nameOf(id).toLowerCase();
        const cn = card(NPC_CARD[id])?.name.toLowerCase() || "";
        if (!nm.includes(q) && !cn.includes(q)) return false;
      }
      return true;
    });

    const pctBeat = Math.round((beat / ppl.length) * 100);
    const winRate = c.played ? Math.round((c.won / c.played) * 100) : 0;

    host.innerHTML = `
      ${top("Lantern Cards", false, `<button class="btn lc-ghost" type="button" data-a="guide">${showGuide ? "Hide Rules" : "Rules"}</button>`)}
      <div class="lc-scroll">
        <section class="lc-hero">
          <div class="lc-hero-main">
            <div class="lc-hero-stats">
              <span class="lc-pill">🏆 ${beat}/${ppl.length} Residents (${pctBeat}%)</span>
              <span class="lc-pill">🃏 ${ownedUnique}/${allCollectible.length} Cards</span>
              <span class="lc-pill">⚔️ ${c.won}/${c.played} Wins (${winRate}%)</span>
              ${c.streak > 0 ? `<span class="lc-pill lc-pill-hot">🔥 ${c.streak} Streak</span>` : ""}
            </div>
            <div class="lc-prog"><i style="width:${pctBeat}%"></i></div>
            <p class="lc-sub">Light 2 of 3 lanterns across 6 rounds. Whoever leads controls Reveal Priority. Beat residents to win their signature cards.</p>
          </div>
          <div class="lc-acts">
            <button class="btn" type="button" data-a="deck">🃏 Deck (${c.deck.length}/${DECK})</button>
            <button class="btn" type="button" data-a="gauntletOpen" ${isDeckValid() ? "" : "disabled"}>⚔️ Gauntlet</button>
            <button class="btn btn-accent" type="button" data-a="packs">🏮 Packs</button>
          </div>
        </section>

        ${showGuide ? `
          <section class="lc-guide">
            <div><strong>⚡ Reveal Priority</strong><p>Whoever leads in lanterns (or total power on ties) reveals cards first each round. Use this to snipe with Curses or dodge with Scout!</p></div>
            <div><strong>🔄 Opening Mulligan</strong><p>In Round 1 before playing, tap <em>Mulligan</em> to redraw your opening hand if your curve is too heavy.</p></div>
            <div><strong>🔥 Raise Stakes (×2)</strong><p>Confident? Ante ${ANTE_COST} mon once per match to double your mon payout if you win.</p></div>
            <div><strong>🎯 Daily Bounty</strong><p>Beat today's featured challenger once a day for +${BOUNTY_BONUS} bonus mon.</p></div>
          </section>` : ""}

        <section class="lc-bounty${bountyDone ? " done" : ""}">
          <span class="lc-face">${api.face(bounty)}</span>
          <div class="lc-bounty-info">
            <small>${bountyDone ? "✓ TODAY'S BOUNTY CLAIMED" : `🎯 TODAY'S BOUNTY · +${BOUNTY_BONUS} MON`}</small>
            <strong>${esc(nameOf(bounty))} <span class="lc-tier-tag">${TIERS[tierOf(bounty)]}</span></strong>
            <span>Signature: <b>${esc(bountyCard.name)}</b> (${bountyCard.cost}⚡ / ${bountyCard.power}⚔) — ${esc(bountyCard.text || "Pure power.")}</span>
          </div>
          <button type="button" class="btn btn-accent" data-a="duel" data-v="${esc(bounty)}" ${isDeckValid() ? "" : "disabled"}>Challenge</button>
        </section>

        ${msg ? `<p class="lc-msg">${esc(msg)}</p>` : ""}
        ${isDeckValid() ? "" : `<p class="lc-msg warn">Your active deck needs exactly ${DECK} valid cards before you can duel.</p>`}

        <div class="lc-toolbar">
          <input type="search" class="lc-search" id="lc-hub-q" placeholder="Search resident or card…" value="${esc(hubSearch)}" aria-label="Search opponents">
          <div class="lc-chips">
            ${[["all", "All"], ["unbeaten", "Unbeaten"], ["bonus", "Bonus Ready"], ["mastered", "Mastered"]].map(([k, l]) =>
              `<button type="button" class="lc-chip${hubFilter === k ? " on" : ""}" data-a="hfilter" data-v="${k}">${l}</button>`
            ).join("")}
          </div>
        </div>

        ${TIERS.map((t, n) => {
          const list = filtered.filter((id) => tierOf(id) === n);
          if (!list.length) return "";
          return `
            <h3 class="lc-tier-hd"><span>${t}</span><small>${list.filter((id) => c.wins[id]).length}/${list.length} beaten</small></h3>
            <div class="lc-foes">
              ${list.map((id) => {
                const sig = card(NPC_CARD[id]);
                const w = c.wins[id] || 0;
                const bonus = !c.day.ids[id];
                return `<button type="button" class="lc-foe${w ? " won" : ""}${id === bounty && !bountyDone ? " bounty" : ""}" data-a="duel" data-v="${esc(id)}" ${isDeckValid() ? "" : "disabled"}>
                  <span class="lc-foe-top">${w ? `<i class="lc-win-badge">×${w}</i>` : `<i class="lc-new-badge">NEW</i>`}${bonus ? `<i class="lc-bonus-dot" title="Daily bonus ready">★</i>` : ""}</span>
                  <span class="lc-face">${api.face(id)}</span>
                  <strong>${esc(nameOf(id))}</strong>
                  <small class="lc-foe-sig">${esc(sig.name)} (${sig.cost}/${sig.power})</small>
                </button>`;
              }).join("")}
            </div>`;
        }).join("") || `<p class="lc-empty">No residents match your filter.</p>`}
      </div>`;
    msg = "";
    const sq = host.querySelector("#lc-hub-q");
    if (sq) {
      sq.oninput = (e) => {
        hubSearch = e.target.value;
        const pos = sq.selectionStart;
        hub();
        const nq = host.querySelector("#lc-hub-q");
        if (nq) { nq.focus(); nq.setSelectionRange(pos, pos); }
      };
    }
  }

  function syncActiveDeck() {
    c.decks[c.activeDeck].cards = [...c.deck];
    api.save();
  }

  function deck() {
    const allOwned = [...COMMONS, ...SIGNATURES, ...EXTRA_CARDS].filter((d) => c.own[d.id] > 0);
    const q = deckSearch.trim().toLowerCase();
    const list = allOwned
      .filter((d) => {
        const inDeck = c.deck.includes(d.id);
        if (deckFilter === "in" && !inDeck) return false;
        if (["folk", "beast", "thing"].includes(deckFilter) && d.kind !== deckFilter) return false;
        if (deckCost !== "all") {
          const ct = +deckCost;
          if (ct === 6 ? d.cost < 6 : d.cost !== ct) return false;
        }
        if (q && !d.name.toLowerCase().includes(q) && !(d.text || "").toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => a.cost - b.cost || b.power - a.power || a.name.localeCompare(b.name));

    const deckCards = c.deck.map((id) => card(id)).filter(Boolean);
    const avgCost = deckCards.length ? (deckCards.reduce((a, d) => a + d.cost, 0) / deckCards.length).toFixed(1) : "0.0";
    const avgPow = deckCards.length ? (deckCards.reduce((a, d) => a + d.power, 0) / deckCards.length).toFixed(1) : "0.0";
    const curve = [1, 2, 3, 4, 5, 6].map((k) => deckCards.filter((d) => (k === 6 ? d.cost >= 6 : d.cost === k)).length);
    const maxCurve = Math.max(1, ...curve);
    const kinds = { folk: 0, beast: 0, thing: 0 };
    deckCards.forEach((d) => { kinds[d.kind] = (kinds[d.kind] || 0) + 1; });
    const earlyCount = curve[0] + curve[1];

    host.innerHTML = `
      ${top(`Deck Builder (${c.deck.length}/${DECK})`)}
      <div class="lc-scroll">
        <div class="lc-deck-slots">
          ${c.decks.map((sl, idx) => `<button type="button" class="lc-chip${c.activeDeck === idx ? " on" : ""}" data-a="slot" data-v="${idx}">${esc(sl.name)} (${sl.cards.length}/${DECK})</button>`).join("")}
          <span class="lc-spacer"></span>
          <button class="btn lc-sm lc-ghost" type="button" data-a="expDeck" ${c.deck.length ? "" : "disabled"}>Export</button>
          <button class="btn lc-sm lc-ghost" type="button" data-a="impDeck">Import</button>
          <button class="btn lc-sm lc-ghost" type="button" data-a="clearDeck" ${c.deck.length ? "" : "disabled"}>Clear</button>
        </div>

        <section class="lc-deck-dash">
          <div class="lc-curve" title="Energy Curve">
            ${curve.map((cnt, i) => `
              <div class="lc-curve-col">
                <span>${cnt}</span>
                <div class="lc-curve-bar"><i style="height:${Math.round((cnt / maxCurve) * 100)}%"></i></div>
                <small>${i === 5 ? "6+" : i + 1}⚡</small>
              </div>`).join("")}
          </div>
          <div class="lc-deck-meta">
            <div class="lc-deck-stats">
              <strong>Avg Cost: ${avgCost}⚡</strong> · <strong>Avg Power: ${avgPow}⚔</strong>
              <span class="lc-syn">Folk ${kinds.folk} · Beast ${kinds.beast} · Thing ${kinds.thing}${deckCards.length === DECK && earlyCount < 3 ? ` · <em class="lc-warn">Low early-game (1–2⚡)</em>` : ""}</span>
            </div>
            <div class="lc-presets">
              <small>Auto-build:</small>
              ${Object.entries(DECK_PRESETS).map(([k, v]) => `<button type="button" class="btn lc-sm" data-a="auto" data-v="${k}">${esc(v.label)}</button>`).join("")}
            </div>
            <div class="lc-deck-strip">
              ${c.deck.map((id, idx) => {
                const d = card(id);
                return d ? `<button type="button" class="lc-strip-chip lc-${d.kind}" data-a="remIdx" data-v="${idx}" title="Remove ${esc(d.name)}"><i>${d.cost}</i><span>${esc(d.name)}</span><b>${d.power}</b></button>` : "";
              }).join("") || `<span class="muted">Pick ${DECK} cards below</span>`}
            </div>
          </div>
        </section>

        <div class="lc-toolbar">
          <input type="search" class="lc-search" id="lc-deck-q" placeholder="Search cards or effects…" value="${esc(deckSearch)}" aria-label="Search cards">
          <div class="lc-chips">
            ${[["all", "All"], ["in", "In Deck"], ["folk", "Folk"], ["beast", "Beast"], ["thing", "Thing"]].map(([k, l]) =>
              `<button type="button" class="lc-chip${deckFilter === k ? " on" : ""}" data-a="dfilter" data-v="${k}">${l}</button>`
            ).join("")}
          </div>
          <div class="lc-chips">
            ${["all", "1", "2", "3", "4", "5", "6"].map((k) =>
              `<button type="button" class="lc-chip${deckCost === k ? " on" : ""}" data-a="dcost" data-v="${k}">${k === "all" ? "Any ⚡" : k === "6" ? "6+⚡" : `${k}⚡`}</button>`
            ).join("")}
          </div>
        </div>

        <div class="lc-deck-grid">
          ${list.map((d) => {
            const n = c.deck.filter((x) => x === d.id).length;
            const max = Math.min(2, c.own[d.id]);
            const meta = fxMeta(d);
            return `<div class="lc-dcard${n ? " in" : ""}">
              ${face(d, d.power, 'tabindex="-1"', "mini")}
              <div class="lc-dcard-body">
                <div class="lc-dcard-hd"><strong>${esc(d.name)}</strong><span class="lc-tag lc-t-${meta.tone}">${meta.tag}</span></div>
                <small>${esc(d.text || "Pure power, no special effect.")}</small>
                <div class="lc-step">
                  <button type="button" class="btn lc-sm" data-a="rem" data-v="${d.id}" ${n ? "" : "disabled"}>−</button>
                  <b>${n}/${max}</b>
                  <button type="button" class="btn lc-sm" data-a="add" data-v="${d.id}" ${n < max && c.deck.length < DECK ? "" : "disabled"}>+</button>
                </div>
              </div>
            </div>`;
          }).join("") || `<p class="lc-empty">No owned cards match your filter.</p>`}
        </div>
      </div>`;

    const sq = host.querySelector("#lc-deck-q");
    if (sq) {
      sq.oninput = (e) => {
        deckSearch = e.target.value;
        const pos = sq.selectionStart;
        deck();
        const nq = host.querySelector("#lc-deck-q");
        if (nq) { nq.focus(); nq.setSelectionRange(pos, pos); }
      };
    }
  }

  function packs() {
    const allFlipped = pack && pack.every((p) => p.flipped);
    host.innerHTML = `
      ${top("Card Packs")}
      <div class="lc-scroll lc-packs">
        <p class="lc-sub">Collect extra copies (up to 2 per deck) or discover rare cards. A 3rd copy automatically converts into <strong>+12 mon</strong>.</p>
        <div class="lc-pack-shop">
          <button class="lc-pack" type="button" data-a="buy" data-v="std" ${api.mon() >= PACK_COST ? "" : "disabled"}>
            <span>🏮</span>
            <strong>Lantern Pack</strong>
            <small>3 cards · 12% Signature</small>
            <em>${PACK_COST} mon</em>
          </button>
          <button class="lc-pack grand" type="button" data-a="buy" data-v="grand" ${api.mon() >= GRAND_PACK_COST ? "" : "disabled"}>
            <span>✨</span>
            <strong>Grand Lantern Pack</strong>
            <small>5 cards · 25% Signature + High-cost boost</small>
            <em>${GRAND_PACK_COST} mon</em>
          </button>
        </div>

        ${pack ? `
          <div class="lc-pulled-head">
            <h3>${allFlipped ? "Pack Opened!" : "Tap cards to reveal"}</h3>
            ${allFlipped ? "" : `<button class="btn btn-accent lc-sm" type="button" data-a="flipAll">Reveal All</button>`}
          </div>
          <div class="lc-pulled">
            ${pack.map((p, i) => {
              const d = card(p.id);
              if (!p.flipped) {
                return `<button type="button" class="lc-pack-back" style="--d:${i * 90}ms" data-a="flip" data-v="${i}"><span>🏮</span><small>Tap to reveal</small></button>`;
              }
              return `<div class="lc-pulled-card${p.isNew ? " new" : ""}" style="--d:${i * 60}ms">
                ${face(d, d.power, 'tabindex="-1"', "big")}
                <small class="lc-pulled-tag">${p.dup ? "Duplicate · +12 mon" : p.isNew ? "★ NEW CARD!" : "Copy added"}</small>
                <span class="lc-pulled-txt">${esc(d.text || "Pure power")}</span>
              </div>`;
            }).join("")}
          </div>` : ""}
      </div>`;
  }

  function buy(kind = "std") {
    const isGrand = kind === "grand";
    const cost = isGrand ? GRAND_PACK_COST : PACK_COST;
    if (api.mon() < cost) return;
    api.addMon(-cost);
    const pool = SIGNATURES.filter((d) => c.wins[CARD_NPC[d.id]]);
    const count = isGrand ? 5 : 3;
    const sigChance = isGrand ? 0.25 : 0.12;
    const highCommons = COMMONS.filter((d) => d.cost >= 4);

    pack = Array.from({ length: count }, (_, idx) => {
      let id;
      if (isGrand && idx === count - 1) {
        id = pool.length ? pool[Math.floor(Math.random() * pool.length)].id : highCommons[Math.floor(Math.random() * highCommons.length)].id;
      } else {
        id = pool.length && Math.random() < sigChance ? pool[Math.floor(Math.random() * pool.length)].id : randomCommon();
      }
      const had = c.own[id] || 0;
      if (had >= 2) {
        api.addMon(12);
        return { id, dup: true, flipped: false };
      }
      c.own[id] = had + 1;
      return { id, isNew: !had, flipped: false };
    });
    api.save();
    api.ping("done");
    packs();
  }

  function auto(preset = "balanced") {
    const owned = [...COMMONS, ...SIGNATURES, ...EXTRA_CARDS].flatMap((d) => Array(Math.min(2, c.own[d.id] || 0)).fill(d));
    c.deck = autoDeck(owned, preset);
    syncActiveDeck();
    api.ping("choice");
    deck();
  }

  function startGauntlet() {
    if (!isDeckValid()) return;
    const ppl = SIGNATURES.map((d) => CARD_NPC[d.id]);
    const pick = (t) => {
      const pool = ppl.filter((id) => tierOf(id) === t);
      const list = pool.length ? pool : ppl;
      return list[Math.floor(Math.random() * list.length)];
    };
    const boonPool = [...BOONS].sort(() => Math.random() - 0.5).slice(0, 3);
    gauntlet = { stage: 0, foes: [pick(1), pick(2), pick(4)], boon: "", boonChoices: boonPool };
    view = "gauntlet";
    gauntletScreen();
  }

  function gauntletScreen() {
    if (!gauntlet) return go("hub");
    const g = gauntlet;
    const fId = g.foes[g.stage];
    const sig = card(NPC_CARD[fId]);
    host.innerHTML = `
      ${top("Lantern Gauntlet")}
      <div class="lc-scroll lc-gauntlet">
        <section class="lc-hero">
          <div class="lc-hero-main">
            <h3>3-Match Escalating Run · Stage ${g.stage + 1}/3</h3>
            <p class="lc-sub">Defeat 3 challengers in a row with a Lantern Boon. Winning all 3 awards <strong>+180 mon</strong> and a bonus card!</p>
          </div>
          <div class="lc-g-track">
            ${g.foes.map((fid, i) => `<div class="lc-g-node${i < g.stage ? " done" : i === g.stage ? " cur" : ""}"><span>${i + 1}</span><small>${esc(nameOf(fid))}</small></div>`).join("")}
          </div>
        </section>

        ${!g.boon ? `
          <h3 class="lc-tier-hd"><span>Choose Your Lantern Boon</span></h3>
          <div class="lc-boons">
            ${g.boonChoices.map((b) => `<button type="button" class="lc-boon" data-a="pickBoon" data-v="${b.id}"><strong>✨ ${esc(b.name)}</strong><small>${esc(b.desc)}</small></button>`).join("")}
          </div>` : `
          <div class="lc-bounty">
            <span class="lc-face">${api.face(fId)}</span>
            <div class="lc-bounty-info">
              <small>STAGE ${g.stage + 1} CHALLENGER · ${TIERS[tierOf(fId)].toUpperCase()}</small>
              <strong>${esc(nameOf(fId))}</strong>
              <span>Active Boon: <b>${esc(BOONS.find((x) => x.id === g.boon)?.name || "")}</b> · Signature: ${esc(sig.name)}</span>
            </div>
            <button type="button" class="btn btn-accent" data-a="gauntletFight">Begin Match</button>
          </div>`}
      </div>`;
  }

  function start(id, opts = {}) {
    if (!isDeckValid()) return;
    const tier = tierOf(id);
    const seed = (Math.random() * 2147483647) | 1;
    match = {
      id,
      tier,
      m: newMatch(c.deck, buildDeck(id, tier, seed), seed, skillFor(tier), opts),
      sel: null,
      inspect: null,
      modalCard: null,
      popups: null,
      note: "Select a card in your hand, then click a lantern (or drag it).",
      flash: 0,
      forfeit: false,
      showLog: false,
      log: [],
      dragU: 0,
    };
    view = "match";
    api.ping("open");
    board();
  }

  function board() {
    const M = match;
    const m = M.m;
    const busy = m.phase !== "plan";
    const lead = initiative(m);
    const enLeft = Math.max(0, energyLeft(m));
    const qMine = m.queue.filter((q) => q.s === "me");
    const canMull = !busy && m.round === 1 && !m.mulliganed && !qMine.length && m.me.deck.length > 0;
    const canRaise = !busy && m.stakes === 1 && api.mon() >= ANTE_COST && m.round <= 6;

    const laneHtml = (L, i) => {
      const def = LANTERNS.find((l) => l[0] === L.type) || LANTERNS[0];
      const cap = limit(m, i);
      const foePow = laneTotal(m, i, "foe");
      const curMePow = laneTotal(m, i, "me");
      const projMePow = projectedLaneTotal(m, i, "me");
      const hasQ = qMine.some((q) => q.lane === i);
      const open = M.sel && canPlay(m, "me", M.sel, i);
      const totalBar = Math.max(1, projMePow + foePow);
      const mePct = Math.round((projMePow / totalBar) * 100);

      const foeCards = L.foe.map((x) =>
        face(card(x.id), basePower(m, x, i, "foe"), `data-a="inspect" data-side="foe" data-lane="${i}" data-u="${x.u}"`, x.u === M.flash ? "flash" : "", { noTag: true })
      ).join("");
      const foeEmpty = Array(Math.max(0, cap - L.foe.length)).fill(`<span class="lc-slot-empty"></span>`).join("");

      const mePlaced = L.me.map((x) =>
        face(card(x.id), basePower(m, x, i, "me"), `data-a="inspect" data-side="me" data-lane="${i}" data-u="${x.u}"`, x.u === M.flash ? "flash" : "", { noTag: true })
      ).join("");
      const meQueued = qMine.filter((q) => q.lane === i).map((q) => {
        const pp = projectedCardPower(m, q.c, i, "me");
        return face(card(q.c.id), pp, `data-a="unq" data-v="${q.c.u}" aria-label="Take back ${esc(card(q.c.id).name)}"`, "queued", { noTag: true });
      }).join("");
      const meEmpty = Array(Math.max(0, cap - L.me.length - qMine.filter((q) => q.lane === i).length)).fill(`<span class="lc-slot-empty"></span>`).join("");

      const stateCls = projMePow > foePow ? " mine" : foePow > projMePow ? " theirs" : "";
      const popHtml = M.popups && M.popups.lane === i && M.popups.list?.length
        ? `<div class="lc-popups">${M.popups.list.map((p) => `<span>${esc(p)}</span>`).join("")}</div>`
        : "";
      return `
        <div class="lc-lane${open ? " open" : ""}${stateCls}" data-a="lane" data-v="${i}" data-drop-lane="${i}">
          ${popHtml}
          <div class="lc-slots foe">${foeCards}${foeEmpty}</div>
          <div class="lc-lamp">
            <div class="lc-lamp-scores">
              <b class="foe">${foePow}</b>
              <div class="lc-tug"><i style="width:${mePct}%"></i></div>
              <b class="me">${hasQ && projMePow !== curMePow ? `<small class="lc-proj">${curMePow}→</small>${projMePow}` : projMePow}</b>
            </div>
            <div class="lc-lamp-info">
              <strong>${L.shown ? `🏮 ${esc(def[1])}` : "🌑 Unlit Lantern"}</strong>
              <small>${L.shown ? esc(def[2]) : `Reveals in Round ${i + 1}`}</small>
            </div>
          </div>
          <div class="lc-slots me">${mePlaced}${meQueued}${meEmpty}</div>
        </div>`;
    };

    // Inspector or Note
    let noteHtml = esc(M.note);
    if (M.warn) {
      noteHtml = `<span class="lc-warn">${esc(M.warn)}</span>`;
    } else if (M.inspect) {
      const { c: ic, lane: il, side: is } = M.inspect;
      const d = card(ic.id);
      const bd = il != null ? powerBreakdown(m, ic, il, is) : [{ label: "Base", delta: d.power }, ...(ic.bonus ? [{ label: "Buffs", delta: ic.bonus }] : [])];
      const tot = bd.reduce((a, b) => a + b.delta, 0);
      noteHtml = `<strong>${esc(d.name)}</strong> (${d.cost}⚡ · ${tot}⚔) — ${esc(d.text || "Pure power.")} <span class="lc-bd">[${bd.map((b) => `${b.label} ${b.delta >= 0 ? "+" : ""}${b.delta}`).join(", ")}]</span>`;
    } else if (M.sel) {
      const d = card(M.sel.id);
      const meta = fxMeta(d);
      noteHtml = `<span class="lc-tag lc-t-${meta.tone}">${meta.tag}</span> <strong>${esc(d.name)}</strong> (${d.cost}⚡ / ${d.power + M.sel.bonus}⚔) — ${esc(d.text || "Pure power, no special effect.")} <em>Click a lantern (A/S/D) to place.</em>`;
    }

    const roundPips = [1, 2, 3, 4, 5, 6].map((r) =>
      `<i class="${r < m.round ? "done" : r === m.round ? "cur" : ""}">${r}</i>`
    ).join("");

    host.innerHTML = `
      <header class="lc-top lc-mtop">
        <button class="btn lc-sm" type="button" data-a="forfeit">${M.forfeit ? "Confirm Forfeit?" : "Forfeit"}</button>
        <div class="lc-foe-hud">
          <span class="lc-mini-face">${api.face(M.id)}</span>
          <div>
            <strong>${esc(nameOf(M.id))} <small>${TIERS[M.tier]}</small></strong>
            <small class="lc-init ${lead}">${lead === "me" ? "⚡ You reveal first" : "⚡ Opponent reveals first"}</small>
          </div>
        </div>
        <div class="lc-pips" title="Round ${m.round} of 6">${roundPips}</div>
        <div class="lc-mtop-acts">
          <button class="btn lc-sm lc-raise${m.stakes > 1 ? " on" : ""}" type="button" data-a="raise" ${canRaise ? "" : "disabled"} title="Ante ${ANTE_COST} mon to double win payout">${m.stakes > 1 ? "🔥 ×2 Stakes" : `🔥 Raise (${ANTE_COST})`}</button>
          <button class="btn lc-sm lc-ghost" type="button" data-a="log">${M.showLog ? "Hide Log" : "Log"}</button>
        </div>
      </header>

      <div class="lc-board-wrap">
        <div class="lc-board">${m.lanes.map(laneHtml).join("")}</div>
        ${M.showLog ? `<aside class="lc-log"><h4>Match Log</h4>${M.log.length ? M.log.slice(-14).reverse().map((l) => `<p>${esc(l)}</p>`).join("") : `<p class="muted">No plays yet.</p>`}</aside>` : ""}
      </div>

      <p class="lc-note" aria-live="polite">${noteHtml}</p>

      <div class="lc-bar">
        <div class="lc-energy" title="Energy left this round">
          <b>${enLeft}</b>
          <small>${m.me.extra ? `+${m.me.extra} next` : "energy"}</small>
        </div>
        <div class="lc-hand">
          ${m.me.hand.map((x, n) => {
            const d = card(x.id);
            const tooExp = d.cost > enLeft;
            return face(
              d,
              d.power + x.bonus,
              `data-a="hand" data-v="${x.u}" draggable="${!busy && !tooExp}" aria-label="${esc(d.name)}, cost ${d.cost}" ${busy ? "disabled" : ""}`,
              `${M.sel === x ? "sel " : ""}${tooExp ? "dear" : ""}`,
              { key: n + 1 }
            );
          }).join("")}
        </div>
        <div class="lc-bar-acts">
          ${M.sel ? `<button class="btn lc-sm lc-ghost" type="button" data-a="zoomSel" title="Inspect selected card (Q)">🔍</button>` : ""}
          ${canMull ? `<button class="btn lc-sm" type="button" data-a="mulligan" title="Redraw your opening hand once (M)">🔄 Mulligan</button>` : ""}
          ${qMine.length && !busy ? `<button class="btn lc-sm" type="button" data-a="unqAll" title="Clear queued cards">↩ Clear</button>` : ""}
          <button class="btn btn-accent lc-end" type="button" data-a="end" ${busy ? "disabled" : ""}>
            ${busy ? "Revealing…" : m.round === 6 ? "Final Turn" : "End Turn"} <kbd>Space</kbd>
          </button>
        </div>
      </div>
      ${M.modalCard ? (() => {
        const { c: mc, lane: ml, side: ms } = M.modalCard;
        const md = card(mc.id);
        const bd = ml != null ? powerBreakdown(m, mc, ml, ms) : [{ label: "Base", delta: md.power }, ...(mc.bonus ? [{ label: "Buffs", delta: mc.bonus }] : [])];
        const tot = bd.reduce((a, b) => a + b.delta, 0);
        const meta = fxMeta(md);
        return `<div class="lc-modal-bg" data-a="closeZoom">
          <div class="lc-modal" onclick="event.stopPropagation()">
            ${face(md, tot, 'tabindex="-1"', "big")}
            <div class="lc-modal-info">
              <div class="lc-dcard-hd"><strong>${esc(md.name)}</strong><span class="lc-tag lc-t-${meta.tone}">${meta.tag}</span></div>
              <small class="muted">${md.kind.toUpperCase()} · ${cardRarity(md).toUpperCase()}</small>
              <p>${esc(md.text || "Pure power, no special effect.")}</p>
              <div class="lc-modal-bd">${bd.map((b) => `<span>${esc(b.label)}: <b>${b.delta >= 0 ? "+" : ""}${b.delta}</b></span>`).join("")}</div>
              <button class="btn lc-sm" type="button" data-a="closeZoom">Close</button>
            </div>
          </div>
        </div>`;
      })() : ""}`;
    M.warn = "";

    // Drag & drop support
    host.querySelectorAll(".lc-hand .lc-card[draggable=true]").forEach((el) => {
      el.ondragstart = (e) => {
        M.dragU = +el.dataset.v;
        M.sel = m.me.hand.find((h) => h.u === M.dragU) || null;
        e.dataTransfer?.setData("text/plain", String(M.dragU));
      };
    });
    host.querySelectorAll("[data-drop-lane]").forEach((el) => {
      el.ondragover = (e) => {
        if (M.sel && canPlay(m, "me", M.sel, +el.dataset.dropLane)) {
          e.preventDefault();
          el.classList.add("drag-over");
        }
      };
      el.ondragleave = () => el.classList.remove("drag-over");
      el.ondrop = (e) => {
        e.preventDefault();
        el.classList.remove("drag-over");
        const laneIdx = +el.dataset.dropLane;
        if (M.sel) pickLane(laneIdx);
      };
    });
  }

  function reveal() {
    const m = match.m;
    match.sel = null;
    match.inspect = null;
    endTurn(m);
    const step = () => {
      if (!alive || !match || match.m !== m) return;
      const r = revealNext(m);
      if (!r) return;
      if (r.done) {
        match.flash = 0;
        match.popups = null;
        if (m.phase === "over") return finish();
        match.note = m.round <= 3 ? `Round ${m.round}. A new lantern is lit!` : `Round ${m.round}. Plan your plays.`;
        api.ping("choice");
        return board();
      }
      match.flash = r.c.u;
      match.popups = r.popups?.length ? { lane: r.lane, list: r.popups } : null;
      const who = r.s === "me" ? "You" : nameOf(match.id);
      const d = card(r.c.id);
      const lanternName = LANTERNS.find((l) => l[0] === m.lanes[r.lane].type)?.[1] || "Lantern";
      const line = r.fizzled
        ? `${who}: ${d.name} had no room at ${lanternName} and fizzled.`
        : `${who} played ${d.name} at ${lanternName}${r.note ? ` (${r.note})` : ""}.`;
      match.note = line;
      match.log.push(`R${m.round}: ${line}`);
      api.ping("blip");
      board();
      timer = setTimeout(step, delay);
    };
    step();
  }

  function finish() {
    const M = match;
    const r = M.m.result;
    const id = M.id;
    const sig = NPC_CARD[id];
    const ppl = SIGNATURES.map((d) => CARD_NPC[d.id]);
    const bounty = dailyBountyId(ppl);
    c.played++;
    let lines = [];
    let pay = 0;

    if (r.winner === "me") {
      c.won++;
      c.streak = (c.streak || 0) + 1;
      c.bestStreak = Math.max(c.bestStreak || 0, c.streak);
      const n = (c.wins[id] = (c.wins[id] || 0) + 1);
      if (n === 1) {
        const base = 40 + M.tier * 35;
        pay += base;
        c.own[sig] = Math.max(1, c.own[sig] || 0);
        lines.push(`✨ Unlocked ${card(sig).name} (+${base} mon)`);
      } else if (n === 2 && (c.own[sig] || 0) < 2) {
        c.own[sig] = 2;
        lines.push(`✨ Second copy of ${card(sig).name} unlocked!`);
      }
      if (!c.day.ids[id]) {
        c.day.ids[id] = 1;
        const db = 15 + M.tier * 10;
        pay += db;
        lines.push(`★ Daily resident bonus (+${db} mon)`);
      }
      if (id === bounty && !c.day.bounty) {
        c.day.bounty = 1;
        pay += BOUNTY_BONUS;
        lines.push(`🎯 Daily Bounty cleared (+${BOUNTY_BONUS} mon)`);
      }
      if (c.streak >= 3) {
        const sb = Math.min(30, c.streak * 5);
        pay += sb;
        lines.push(`🔥 ${c.streak}-win streak bonus (+${sb} mon)`);
      }
      if (M.m.stakes > 1) {
        pay *= M.m.stakes;
        lines.push(`🔥 Raised Stakes doubled payout! (×${M.m.stakes})`);
      }
      if (pay) {
        api.addMon(pay);
        lines.push(`Total earned: +${pay} mon`);
      } else {
        lines.push("Today's bonus for this resident is already claimed.");
      }
      if (SIGNATURES.every((d) => c.wins[CARD_NPC[d.id]]) && !c.master) {
        c.master = 1;
        api.addMon(500);
        api.giveHat("lanternmaster");
        lines.push(`👑 All ${SIGNATURES.length} residents beaten! Lantern Master's Hat + 500 mon!`);
      }
      if (gauntlet) {
        gauntlet.stage++;
        if (gauntlet.stage >= 3) {
          const gp = 180;
          const bonusId = randomCommon();
          api.addMon(gp);
          if ((c.own[bonusId] || 0) < 2) {
            c.own[bonusId] = (c.own[bonusId] || 0) + 1;
            lines.push(`🏆 GAUNTLET COMPLETE! +${gp} mon & Bonus Card: ${card(bonusId).name}!`);
          } else {
            api.addMon(12);
            lines.push(`🏆 GAUNTLET COMPLETE! +${gp + 12} mon!`);
          }
          gauntlet = null;
        } else {
          lines.push(`⚔️ Gauntlet Stage ${gauntlet.stage}/3 cleared!`);
        }
      }
      api.ping("done");
    } else if (r.winner === "draw") {
      lines.push("A perfect draw. Your win streak is preserved.");
      if (M.m.stakes > 1) {
        api.addMon(ANTE_COST);
        lines.push(`Ante refunded (+${ANTE_COST} mon)`);
      }
    } else {
      c.streak = 0;
      if (gauntlet) {
        lines.push("Gauntlet run ended.");
        gauntlet = null;
      }
      lines.push("They keep their card. Adjust your deck or lantern plan and try again.");
      if (M.m.stakes > 1) lines.push(`Lost ${ANTE_COST} mon ante from Raised Stakes.`);
    }
    api.save();
    view = "result";

    const title = r.winner === "me" ? "You Lit the Night!" : r.winner === "draw" ? "Dead Even" : `${nameOf(id)} Wins`;
    host.innerHTML = `
      ${top(title)}
      <div class="lc-scroll lc-result">
        <span class="lc-face big">${api.face(id)}</span>
        <h3>Lanterns: ${r.me} to ${r.foe}${r.me === r.foe && r.winner !== "draw" ? " (decided on total power)" : ""}</h3>
        <p class="muted">Total Power: ${r.ta} vs ${r.tb}</p>
        <div class="lc-scores">
          ${r.lanes.map((w, i) => {
            const L = M.m.lanes[i];
            const d = LANTERNS.find((l) => l[0] === L.type);
            return `<div class="${w}"><strong>${esc(d[1])}</strong><span>${laneTotal(M.m, i, "me")} vs ${laneTotal(M.m, i, "foe")}</span></div>`;
          }).join("")}
        </div>
        <ul>${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>
        <div class="lc-acts">
          ${gauntlet ? `<button class="btn btn-accent" type="button" data-a="gauntletNext">Next Gauntlet Stage (${gauntlet.stage + 1}/3) →</button>` : `<button class="btn btn-accent" type="button" data-a="again">Rematch</button>`}
          <button class="btn" type="button" data-a="deck">Edit Deck</button>
          <button class="btn" type="button" data-a="hub">All Residents</button>
        </div>
      </div>`;
    match = null;
    lastFoe = id;
  }

  const go = (v) => {
    clearTimeout(timer);
    match = null;
    view = v;
    pack = v === "packs" ? pack : null;
    ({ hub, deck, packs }[v])();
    host.scrollTop = 0;
  };

  const pickHand = (u) => {
    const M = match;
    if (!M || M.m.phase !== "plan") return;
    const x = M.m.me.hand.find((h) => h.u === u);
    if (!x) return;
    M.inspect = null;
    M.sel = M.sel === x ? null : x;
    api.ping("blip");
    board();
  };

  const pickLane = (i) => {
    const M = match;
    if (!M?.sel || M.m.phase !== "plan") return;
    if (queuePlay(M.m, M.sel, i)) {
      M.sel = null;
      M.inspect = null;
      M.note = "Tap a queued card to take it back, or End Turn.";
      api.ping("choice");
    } else {
      M.warn = card(M.sel.id).cost > energyLeft(M.m) ? "Not enough energy for this card." : `That lantern is full (max ${limit(M.m, i)}).`;
    }
    board();
  };

  host.onclick = (e) => {
    const b = e.target.closest("[data-a]");
    if (!b || !host.contains(b) || b.disabled) return;
    const a = b.dataset.a;
    const v = b.dataset.v;
    if (a === "leave") return api.leave();
    if (a === "hub" || a === "deck" || a === "packs") return go(a);
    if (a === "guide") { showGuide = !showGuide; return hub(); }
    if (a === "hfilter") { hubFilter = v; return hub(); }
    if (a === "dfilter") { deckFilter = v; return deck(); }
    if (a === "dcost") { deckCost = v; return deck(); }
    if (a === "slot") {
      c.activeDeck = +v;
      c.deck = [...c.decks[c.activeDeck].cards];
      api.save();
      return deck();
    }
    if (a === "clearDeck") { c.deck = []; syncActiveDeck(); return deck(); }
    if (a === "expDeck") {
      const code = "LC1:" + btoa(JSON.stringify(c.deck));
      navigator.clipboard?.writeText(code).catch(() => {});
      prompt("Deck code (copied to clipboard):", code);
      return;
    }
    if (a === "impDeck") {
      const raw = prompt("Paste an LC1: deck code:");
      if (!raw) return;
      try {
        const arr = JSON.parse(atob(raw.trim().replace(/^LC1:/, "")));
        if (!Array.isArray(arr)) throw 0;
        const next = [];
        for (const id of arr) {
          if (next.length >= DECK) break;
          const ownMax = Math.min(2, c.own[id] || 0);
          if (card(id) && next.filter((x) => x === id).length < ownMax) next.push(id);
        }
        c.deck = next;
        syncActiveDeck();
        api.ping("choice");
        deck();
      } catch {
        alert("Invalid deck code.");
      }
      return;
    }
    if (a === "gauntletOpen") return startGauntlet();
    if (a === "pickBoon") { if (gauntlet) { gauntlet.boon = v; api.ping("choice"); gauntletScreen(); } return; }
    if (a === "gauntletFight") { if (gauntlet) return start(gauntlet.foes[gauntlet.stage], { boon: gauntlet.boon }); return; }
    if (a === "gauntletNext") return gauntletScreen();
    if (a === "duel") { gauntlet = null; return start(v); }
    if (a === "again") { gauntlet = null; return lastFoe && start(lastFoe); }
    if (a === "buy") return buy(v);
    if (a === "flip") { if (pack?.[+v]) { pack[+v].flipped = true; api.ping("blip"); packs(); } return; }
    if (a === "flipAll") { if (pack) { pack.forEach((p) => (p.flipped = true)); api.ping("choice"); packs(); } return; }
    if (a === "auto") return auto(v);
    if (a === "add") { if (c.deck.length < DECK) c.deck.push(v); syncActiveDeck(); return deck(); }
    if (a === "rem") { const i = c.deck.indexOf(v); if (i >= 0) c.deck.splice(i, 1); syncActiveDeck(); return deck(); }
    if (a === "remIdx") { c.deck.splice(+v, 1); syncActiveDeck(); return deck(); }

    if (!match) return;
    if (a === "hand") return pickHand(+v);
    if (a === "lane") return pickLane(+v);
    if (a === "unq") {
      e.stopPropagation();
      const q = match.m.queue.find((x) => x.c.u === +v);
      if (q) { unqueue(match.m, q.c); api.ping("blip"); board(); }
      return;
    }
    if (a === "unqAll") {
      for (const q of match.m.queue.filter((x) => x.s === "me")) unqueue(match.m, q.c);
      api.ping("blip");
      return board();
    }
    if (a === "mulligan") {
      if (mulligan(match.m)) {
        match.sel = null;
        match.note = "Opening hand redrawn!";
        api.ping("choice");
        board();
      }
      return;
    }
    if (a === "raise") {
      if (match.m.stakes === 1 && api.mon() >= ANTE_COST) {
        api.addMon(-ANTE_COST);
        match.m.stakes = 2;
        match.note = `Stakes raised ×2! (${ANTE_COST} mon ante placed)`;
        match.log.push(`R${match.m.round}: You raised the stakes to ×2.`);
        api.ping("done");
        board();
      }
      return;
    }
    if (a === "log") { match.showLog = !match.showLog; return board(); }
    if (a === "zoomSel") { if (match.sel) { match.modalCard = { c: match.sel, lane: null, side: "me" }; board(); } return; }
    if (a === "closeZoom") { match.modalCard = null; return board(); }
    if (a === "inspect") {
      e.stopPropagation();
      const lane = +b.dataset.lane;
      if (match.sel) return pickLane(lane);
      const side = b.dataset.side;
      const u = +b.dataset.u;
      const fc = match.m.lanes[lane][side].find((x) => x.u === u);
      if (fc) { match.inspect = { c: fc, lane, side }; board(); }
      return;
    }
    if (a === "end" && match.m.phase === "plan") return reveal();
    if (a === "forfeit") {
      if (!match.forfeit) { match.forfeit = true; return board(); }
      c.played++;
      c.streak = 0;
      gauntlet = null;
      api.save();
      msg = `You forfeited against ${nameOf(match.id)}.`;
      return go("hub");
    }
  };

  host.oncontextmenu = (e) => {
    if (!match) return;
    const b = e.target.closest("[data-a=hand],[data-a=inspect]");
    if (!b) return;
    e.preventDefault();
    if (b.dataset.a === "hand") {
      const hc = match.m.me.hand.find((x) => x.u === +b.dataset.v);
      if (hc) { match.modalCard = { c: hc, lane: null, side: "me" }; board(); }
    } else {
      const fc = match.m.lanes[+b.dataset.lane]?.[b.dataset.side]?.find((x) => x.u === +b.dataset.u);
      if (fc) { match.modalCard = { c: fc, lane: +b.dataset.lane, side: b.dataset.side }; board(); }
    }
  };

  const onKey = (e) => {
    if (!host.isConnected || e.metaKey || e.ctrlKey || e.altKey || document.querySelector(".modal")) return;
    if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    e.stopPropagation();
    if (k === "escape") {
      e.preventDefault();
      if (match?.modalCard) { match.modalCard = null; return board(); }
      if (view === "hub") api.leave();
      else if (view === "match") { if (match) { match.forfeit = !match.forfeit; board(); } }
      else go("hub");
      return;
    }
    if (!match || match.m.phase !== "plan") return;
    if (/^[1-7]$/.test(k)) {
      e.preventDefault();
      const x = match.m.me.hand[+k - 1];
      if (x) pickHand(x.u);
    } else if (["a", "s", "d"].includes(k)) {
      e.preventDefault();
      pickLane("asd".indexOf(k));
    } else if (k === "q" && match.sel) {
      e.preventDefault();
      match.modalCard = { c: match.sel, lane: null, side: "me" };
      board();
    } else if (k === "z") {
      const last = match.m.queue.filter((x) => x.s === "me").pop();
      if (last) { e.preventDefault(); unqueue(match.m, last.c); api.ping("blip"); board(); }
    } else if (k === "l") {
      e.preventDefault();
      match.showLog = !match.showLog;
      board();
    } else if (k === " " || k === "enter") {
      if (e.target.closest?.("[data-a]:not([data-a=end])")) return;
      e.preventDefault();
      if (!e.repeat) reveal();
    }
  };

  window.addEventListener("keydown", onKey, true);
  host.__cards = { get match() { return match; }, start, go, reveal, pickHand, pickLane, finish };
  if (startFoe && isDeckValid()) start(startFoe);
  else hub();

  return () => {
    alive = false;
    clearTimeout(timer);
    window.removeEventListener("keydown", onKey, true);
  };
}
