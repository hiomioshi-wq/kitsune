// Kitsune Treasury: manage your Koban balance, claim daily allowances,
// inspect cross-realm balances, and spend Koban in the shop.
import { $, $$, esc, icon, toast, today } from "../util.js";
import { setCrumbs } from "../main.js";
import { settings, saveSettings, kvGet } from "../store.js";
import { setFur } from "../den.js";
import { applyDecor } from "../decor.js";
import {
  SHOP_ITEMS,
  SHOP_TITLES,
  GOLD_FORGE_COST,
  GOLD_MELT_VALUE,
  loadCurrency,
  claimDailyAllowance,
  buyShopItem,
  forgeGoldKoban,
  meltGoldKoban,
  depositWorldMon,
  equipTitle,
  bountiesStatus,
  claimBounty,
  spinTreasuryWheel,
  milestonesStatus,
  claimMilestone,
  wagerStatus,
  placeReadingWager,
  settleReadingWager,
  playCoinFlip,
  redeemKobanCode,
  crossBalances,
  syncReadingRewards,
} from "../currency.js";

const fmt = (n) => Number(n || 0).toLocaleString();

const CATEGORIES = [
  ["all", "All"],
  ["gold", "Gold Koban Vault"],
  ["boosts", "Boosts & Charms"],
  ["exchange", "Exchange"],
  ["themes", "Themes"],
  ["coats", "Fox Coats"],
  ["cursors", "Cursors"],
  ["wallpapers", "Wallpapers"],
  ["titles", "Titles"],
  ["mystery", "Mystery"],
];

function fmtTime(ts) {
  if (!ts) return "";
  try {
    return new Date(ts).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

export async function render(view) {
  setCrumbs([["Treasury", "treasury"]]);
  let category = "all";
  let ledgerFilter = "all";
  let lastWheelPrize = "";
  let lastFlipText = "";
  let flipSide = "fox";

  const draw = async () => {
    await syncReadingRewards({ silent: true });
    const [st, balances, currentFurId, bounties, milestones, wager, clubSt] = await Promise.all([
      loadCurrency(),
      crossBalances(),
      kvGet("denFur", "amber"),
      bountiesStatus(),
      milestonesStatus(),
      wagerStatus(),
      import("../clubs-data.js").then((m) => m.loadClubsState()).catch(() => null),
    ]);
    const myClub = clubSt?.clubs?.find((c) => c.id === clubSt.myClubId) || null;
    const claimedToday = st.lastDailyClaim === today();
    const boostActive = st.boostDay === today();
    const activeTitle = SHOP_TITLES.find((t) => t.id === st.equippedTitle);
    const permanentItems = SHOP_ITEMS.filter((it) => !it.consumable);
    const items = SHOP_ITEMS.filter((it) => category === "all" || (category === "gold" ? !!it.gold : it.category === category));
    const ledgerRows = st.ledger.filter((e) =>
      ledgerFilter === "all" ||
      (ledgerFilter === "earn" && e.type === "earn") ||
      (ledgerFilter === "spend" && e.type === "spend") ||
      (ledgerFilter === "gold" && e.unit === "gold")
    );

    view.innerHTML = `
      <div class="treasury">
        <section class="treasury-hero panel">
          <div class="treasury-hero-main">
            <p class="eyebrow">Kitsune Treasury</p>
            <div class="treasury-bal-row">
              <h1 class="treasury-bal"><span aria-hidden="true">🪙</span> ${fmt(st.balance)} <small>Koban</small></h1>
              <p class="treasury-gold-bal"><span aria-hidden="true">✨</span> <strong>${fmt(st.goldBalance)}</strong> <small>Gold Koban</small></p>
            </div>
            <p class="lede">Earn Koban by reading, and forge or earn Gold Koban by finishing titles and hitting 7-day streaks.</p>
            ${activeTitle || boostActive || st.goldRush ? `<p class="treasury-flair">${activeTitle ? `<span class="pill reading">${esc(activeTitle.badge)} ${esc(activeTitle.name)}</span>` : ""} ${boostActive ? `<span class="pill completed">⚡ 2× Koban Boost Today</span>` : ""} ${st.goldRush ? `<span class="pill reading">🌟 Gold Rush Active</span>` : ""}</p>` : ""}
            <div class="treasury-stats">
              <span>Earned: <strong class="mono">${fmt(st.lifetimeEarned)}</strong></span>
              <span>Spent: <strong class="mono">${fmt(st.lifetimeSpent)}</strong></span>
              <span>Gold earned: <strong class="mono">${fmt(st.lifetimeGoldEarned)}</strong></span>
              <span>Unlocked: <strong class="mono">${st.unlocked.length} / ${permanentItems.length}</strong></span>
              <span>Daily streak: <strong class="mono">${st.dailyClaimStreak || 0}d</strong></span>
            </div>
          </div>
          <div class="treasury-daily">
            <button class="btn btn-accent btn-lg" type="button" id="tr-daily" ${claimedToday ? "disabled" : ""}>
              ${claimedToday ? `${icon("check")} Claimed Today` : `${icon("star")} Claim Daily Koban`}
            </button>
            <p class="hint">${claimedToday ? "Come back tomorrow to keep your claim streak going." : "25 Koban base + 5 Koban per consecutive day (up to 50). Every 7th day grants +2 Gold Koban!"}</p>
          </div>
        </section>

        <section class="panel treasury-forge">
          <div>
            <h2 class="h3" style="margin:0 0 4px">✨ Gold Koban Forge</h2>
            <p class="hint" style="margin:0">Forge ${GOLD_FORGE_COST} Koban into 1 Gold Koban for the Vault, or melt 1 Gold Koban back into ${GOLD_MELT_VALUE} Koban.</p>
          </div>
          <div class="px-row">
            <button class="btn btn-accent" type="button" id="tr-forge-1" ${st.balance >= GOLD_FORGE_COST ? "" : "disabled"}>Forge 1 Gold (${GOLD_FORGE_COST} 🪙)</button>
            <button class="btn" type="button" id="tr-forge-5" ${st.balance >= GOLD_FORGE_COST * 5 ? "" : "disabled"}>Forge 5 Gold (${GOLD_FORGE_COST * 5} 🪙)</button>
            <button class="btn" type="button" id="tr-melt-1" ${st.goldBalance >= 1 ? "" : "disabled"}>Melt 1 Gold (+${GOLD_MELT_VALUE} 🪙)</button>
            <button class="btn" type="button" id="tr-dep-mon" ${balances.mon >= 250 ? "" : "disabled"}>Deposit 250 mon (+50 🪙)</button>
            <button class="btn" type="button" id="tr-dep-mon-gold" ${balances.mon >= 1000 ? "" : "disabled"}>Deposit 1,000 mon (+2 ✨)</button>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div>
              <h2 class="h2">Cross-Realm Balances</h2>
              <p class="lede" style="margin-top:4px">Your currencies across Kitsune, Kitsune World, and Winterfest.</p>
            </div>
          </div>
          <div class="treasury-realms">
            <article class="panel treasury-realm">
              <span class="treasury-realm-icon" aria-hidden="true">🪙</span>
              <div>
                <strong>Koban</strong>
                <p class="hint">App-wide reading currency</p>
              </div>
              <strong class="mono treasury-realm-val">${fmt(balances.koban)}</strong>
            </article>
            <article class="panel treasury-realm">
              <span class="treasury-realm-icon" aria-hidden="true">✨</span>
              <div>
                <strong>Gold Koban</strong>
                <p class="hint">Prestige Vault currency</p>
              </div>
              <strong class="mono treasury-realm-val">${fmt(balances.goldKoban)}</strong>
            </article>
            <article class="panel treasury-realm">
              <span class="treasury-realm-icon" aria-hidden="true">🏮</span>
              <div>
                <strong>Foxhold mon</strong>
                <p class="hint"><a href="#world">Kitsune World</a> currency</p>
              </div>
              <strong class="mono treasury-realm-val">${fmt(balances.mon)}</strong>
            </article>
            <article class="panel treasury-realm">
              <span class="treasury-realm-icon" aria-hidden="true">🐚</span>
              <div>
                <strong>Moonwake shells</strong>
                <p class="hint"><a href="#world">Moonwake Bay</a> currency</p>
              </div>
              <strong class="mono treasury-realm-val">${fmt(balances.shells)}</strong>
            </article>
            <article class="panel treasury-realm">
              <span class="treasury-realm-icon" aria-hidden="true">🔔</span>
              <div>
                <strong>Snowbells</strong>
                <p class="hint"><a href="#xmas">Winterfest</a> currency</p>
              </div>
              <strong class="mono treasury-realm-val">${fmt(balances.bells)}</strong>
            </article>
            <article class="panel treasury-realm">
              <span class="treasury-realm-icon" aria-hidden="true">${myClub ? esc(myClub.emblem) : "⚔️"}</span>
              <div>
                <strong>${myClub ? `[${esc(myClub.tag)}] Treasury` : "Club Treasury"}</strong>
                <p class="hint"><a href="#clubs">${myClub ? esc(myClub.name) : "Join a Club"}</a></p>
              </div>
              <strong class="mono treasury-realm-val">${myClub ? fmt(myClub.treasury || 0) : "—"}</strong>
            </article>
          </div>
        </section>

        <div class="treasury-bottom">
          <section class="panel">
            <h2 class="h3">🎡 Shrine Wheel of Fortune</h2>
            <p class="hint">Spin for Koban, Foxhold mon, Snowbells, or rare Gold Koban! (${fmt(st.spins || 0)} spins)</p>
            ${lastWheelPrize ? `<p class="status ok" style="margin:8px 0">${esc(lastWheelPrize)}</p>` : ""}
            <div class="px-row" style="margin-top:10px">
              <button class="btn btn-accent" type="button" id="tr-spin-koban" ${st.balance >= 25 ? "" : "disabled"}>Spin (25 🪙)</button>
              <button class="btn" type="button" id="tr-spin-gold" ${st.goldBalance >= 1 ? "" : "disabled"}>Golden Spin (1 ✨)</button>
            </div>
          </section>

          <section class="panel">
            <h2 class="h3">🎯 Daily Reading Wager</h2>
            ${wager.active
              ? `<p class="hint">You wagered <strong>🪙 ${wager.active.stake}</strong> on reading <strong>${wager.targetPages} pages</strong> today (${Math.min(wager.pagesToday, wager.targetPages)}/${wager.targetPages}).</p>
                 <div role="progressbar" aria-valuemin="0" aria-valuemax="${wager.targetPages}" aria-valuenow="${Math.min(wager.pagesToday, wager.targetPages)}" style="height:6px;border-radius:99px;background:var(--line);overflow:hidden;margin:10px 0"><i style="display:block;width:${Math.min(100, Math.round((wager.pagesToday / wager.targetPages) * 100))}%;height:100%;background:var(--accent)"></i></div>
                 ${wager.active.settled
                   ? `<span class="pill pill-done">${icon("check")} Settled (+${wager.active.stake * 2} 🪙)</span>`
                   : `<button class="btn ${wager.readyToSettle ? "btn-accent" : ""}" type="button" id="tr-wager-settle" ${wager.readyToSettle ? "" : "disabled"}>${wager.readyToSettle ? `Claim ${wager.active.stake * 2} 🪙` : `${wager.targetPages - wager.pagesToday} pages left`}</button>`}`
              : `<p class="hint">Stake Koban on reading <strong>15 pages today</strong>. Hit the goal to win <strong>2× your stake</strong>!</p>
                 <div class="px-row" style="margin-top:10px">
                   ${[20, 50, 100].map((amt) => `<button class="btn ${amt === 50 ? "btn-accent" : ""}" type="button" data-tr-wager="${amt}" ${st.balance >= amt ? "" : "disabled"}>Bet ${amt} 🪙</button>`).join("")}
                 </div>`}
          </section>
        </div>

        <div class="treasury-bottom">
          <section class="panel">
            <h2 class="h3">🪙 Koban Coin Flip</h2>
            <p class="hint">Pick <strong>Fox (🦊)</strong> or <strong>Moon (🌙)</strong> and double your bet on a match.</p>
            ${lastFlipText ? `<p class="status" style="margin:8px 0">${esc(lastFlipText)}</p>` : ""}
            <div class="px-row" style="margin:10px 0 8px">
              <button class="btn ${flipSide === "fox" ? "btn-accent" : ""}" type="button" data-tr-side="fox">🦊 Fox</button>
              <button class="btn ${flipSide === "moon" ? "btn-accent" : ""}" type="button" data-tr-side="moon">🌙 Moon</button>
            </div>
            <div class="px-row">
              ${[15, 40, 100].map((amt) => `<button class="btn" type="button" data-tr-flip="${amt}" ${st.balance >= amt ? "" : "disabled"}>Flip ${amt} 🪙</button>`).join("")}
              <button class="btn" type="button" id="tr-flip-gold" ${st.goldBalance >= 1 ? "" : "disabled"}>Flip 1 ✨</button>
            </div>
          </section>

          <section class="panel">
            <h2 class="h3">🎟️ Redeem Voucher Code</h2>
            <p class="hint">Have a Treasury code? Enter it below to claim bonus Koban or Gold Koban. Try <code>KITSUNE</code> or <code>READMORE</code>.</p>
            <form class="px-row" id="tr-code-form" style="margin-top:10px">
              <input class="field" id="tr-code-in" placeholder="Enter code (e.g. KITSUNE)" aria-label="Voucher code" style="max-width:210px;text-transform:uppercase">
              <button class="btn btn-accent" type="submit">Redeem</button>
            </form>
          </section>
        </div>

        <section class="section" aria-labelledby="tr-bounties-title">
          <div class="section-head">
            <div>
              <h2 class="h2" id="tr-bounties-title">Weekly Reading Bounties</h2>
              <p class="lede" style="margin-top:4px">Complete reading milestones each week to claim bonus Koban and Gold Koban.</p>
            </div>
            <span class="pill">${bounties.filter((b) => b.claimed).length} / ${bounties.length} claimed</span>
          </div>
          <div class="treasury-bounties" role="list">
            ${bounties.map((b) => `
              <article class="panel treasury-bounty ${b.claimed ? "is-owned" : ""}" role="listitem">
                <div style="min-width:0;flex:1">
                  <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">
                    <strong>${esc(b.name)}</strong>
                    <span class="mono hint">${fmt(b.have)} / ${fmt(b.need)}</span>
                  </div>
                  <p class="hint" style="margin:3px 0 8px">${esc(b.desc)}</p>
                  <div role="progressbar" aria-label="${esc(b.name)}" aria-valuemin="0" aria-valuemax="${b.need}" aria-valuenow="${b.have}" style="height:6px;border-radius:99px;background:var(--line);overflow:hidden">
                    <i style="display:block;width:${Math.round(b.pct * 100)}%;height:100%;background:var(--accent)"></i>
                  </div>
                </div>
                <div class="treasury-bounty-act">
                  <span class="mono treasury-price">${b.rewardKoban ? `🪙 ${b.rewardKoban}` : ""}${b.rewardKoban && b.rewardGold ? " · " : ""}${b.rewardGold ? `✨ ${b.rewardGold}` : ""}</span>
                  ${b.claimed
                    ? `<span class="pill pill-done">${icon("check")} Claimed</span>`
                    : `<button class="btn ${b.done ? "btn-accent" : ""}" type="button" data-tr-bounty="${esc(b.id)}" ${b.done ? "" : "disabled"}>Claim</button>`}
                </div>
              </article>`).join("")}
          </div>
        </section>

        <section class="section" aria-labelledby="tr-shop-title">
          <div class="section-head">
            <div>
              <h2 class="h2" id="tr-shop-title">Koban Shop</h2>
              <p class="lede" style="margin-top:4px">Unlock Fox Coats for <a href="#den">the Den</a>, reader titles, streak shields, and realm pouches.</p>
            </div>
            <span class="pill">${fmt(st.balance)} Koban · ✨ ${fmt(st.goldBalance)} Gold</span>
          </div>

          <div class="px-row tr-tabs" role="group" aria-label="Filter shop items" style="margin-bottom:14px">
            ${CATEGORIES.map(([key, label]) => `<button class="btn btn-sm ${category === key ? "btn-accent" : ""}" type="button" data-tr-cat="${key}" aria-pressed="${category === key}">${esc(label)}</button>`).join("")}
          </div>

          <div class="treasury-shop" role="list">
            ${items.map((it) => {
              const owned = !it.consumable && st.unlocked.includes(it.id);
              const equipped = it.category === "titles" && st.equippedTitle === it.id;
              const activeTheme = it.category === "themes" && settings.theme === `preset:${it.preset}`;
              const wearingCoat = it.category === "coats" && currentFurId === it.coatId;
              const activeCursor = it.category === "cursors" && settings.cursor === it.cursorId;
              const activeWall = it.category === "wallpapers" && settings.wallpaper === it.wallId;
              const canBuy = it.gold ? st.goldBalance >= it.cost : st.balance >= it.cost;
              let actionHtml = `<button class="btn ${canBuy ? "btn-accent" : ""}" type="button" data-tr-buy="${esc(it.id)}" ${canBuy ? "" : "disabled"}>Buy</button>`;
              if (owned) {
                if (it.category === "titles") {
                  actionHtml = `<button class="btn ${equipped ? "" : "btn-accent"}" type="button" data-tr-equip="${esc(it.id)}">${equipped ? "Unequip" : "Equip"}</button>`;
                } else if (it.category === "themes") {
                  actionHtml = `<button class="btn ${activeTheme ? "" : "btn-accent"}" type="button" data-tr-theme="${esc(it.preset)}" ${activeTheme ? "disabled" : ""}>${activeTheme ? "Active" : "Apply"}</button>`;
                } else if (it.category === "coats") {
                  actionHtml = `<button class="btn ${wearingCoat ? "" : "btn-accent"}" type="button" data-tr-coat="${esc(it.coatId)}" ${wearingCoat ? "disabled" : ""}>${wearingCoat ? "Wearing" : "Wear"}</button>`;
                } else if (it.category === "cursors") {
                  actionHtml = `<button class="btn ${activeCursor ? "" : "btn-accent"}" type="button" data-tr-cursor="${esc(it.cursorId)}" ${activeCursor ? "disabled" : ""}>${activeCursor ? "Active" : "Equip"}</button>`;
                } else if (it.category === "wallpapers") {
                  actionHtml = `<button class="btn ${activeWall ? "" : "btn-accent"}" type="button" data-tr-wall="${esc(it.wallId)}" ${activeWall ? "disabled" : ""}>${activeWall ? "Active" : "Apply"}</button>`;
                } else {
                  actionHtml = `<span class="pill pill-done">${icon("check")} Owned</span>`;
                }
              }
              return `
                <article class="panel treasury-item ${owned ? "is-owned" : ""} ${it.gold ? "is-gold" : ""}" role="listitem">
                  <div class="treasury-item-head">
                    <span class="treasury-item-icon" aria-hidden="true">${it.swatch ? `<i class="den-swatch" style="background:${it.swatch}"></i>` : it.icon}</span>
                    <div style="min-width:0;flex:1">
                      <strong>${esc(it.name)}</strong>
                      <p class="hint" style="margin:4px 0 0">${esc(it.desc)}</p>
                    </div>
                  </div>
                  <div class="treasury-item-foot">
                    <span class="mono treasury-price">${it.gold ? `✨ ${fmt(it.cost)} Gold` : `🪙 ${fmt(it.cost)}`}</span>
                    ${actionHtml}
                  </div>
                </article>`;
            }).join("")}
          </div>
        </section>

        <section class="section" aria-labelledby="tr-milestones-title">
          <div class="section-head">
            <div>
              <h2 class="h2" id="tr-milestones-title">Treasury Milestones</h2>
              <p class="lede" style="margin-top:4px">Lifetime achievements for earning and collecting across Kitsune.</p>
            </div>
            <span class="pill">${milestones.filter((m) => m.claimed).length} / ${milestones.length} claimed</span>
          </div>
          <div class="treasury-bounties" role="list">
            ${milestones.map((m) => `
              <article class="panel treasury-bounty ${m.claimed ? "is-owned" : ""}" role="listitem">
                <div style="min-width:0;flex:1">
                  <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">
                    <strong>${esc(m.name)}</strong>
                    <span class="mono hint">${fmt(m.have)} / ${fmt(m.need)}</span>
                  </div>
                  <p class="hint" style="margin:3px 0 8px">${esc(m.desc)}</p>
                  <div role="progressbar" aria-label="${esc(m.name)}" aria-valuemin="0" aria-valuemax="${m.need}" aria-valuenow="${m.have}" style="height:6px;border-radius:99px;background:var(--line);overflow:hidden">
                    <i style="display:block;width:${Math.round(m.pct * 100)}%;height:100%;background:var(--accent)"></i>
                  </div>
                </div>
                <div class="treasury-bounty-act">
                  <span class="mono treasury-price">${m.rewardKoban ? `🪙 ${m.rewardKoban}` : ""}${m.rewardKoban && m.rewardGold ? " · " : ""}${m.rewardGold ? `✨ ${m.rewardGold}` : ""}</span>
                  ${m.claimed
                    ? `<span class="pill pill-done">${icon("check")} Claimed</span>`
                    : `<button class="btn ${m.done ? "btn-accent" : ""}" type="button" data-tr-milestone="${esc(m.id)}" ${m.done ? "" : "disabled"}>Claim</button>`}
                </div>
              </article>`).join("")}
          </div>
        </section>

        <div class="treasury-bottom">
          <section class="panel">
            <h2 class="h3">How to Earn Koban</h2>
            <ul class="treasury-earn-list">
              <li><span>Every 5 pages read</span><strong class="mono">+5 Koban</strong></li>
              <li><span>Every 10 minutes reading or listening</span><strong class="mono">+10 Koban</strong></li>
              <li><span>Completing a daily Den quest</span><strong class="mono">+25 Koban</strong></li>
              <li><span>Finishing a book, manga, or audiobook</span><strong class="mono">+50 Koban · +1 ✨</strong></li>
              <li><span>Daily Treasury allowance (+streak bonus)</span><strong class="mono">+25–50 Koban</strong></li>
              <li><span>Forge 100 Koban or 7-day claim streak</span><strong class="mono">+1–2 Gold Koban ✨</strong></li>
            </ul>
            <a class="btn" href="#den" style="margin-top:12px">${icon("tails")} Visit the Den</a>
          </section>

          <section class="panel">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px">
              <h2 class="h3" style="margin:0">Recent Ledger</h2>
              <div class="px-row" role="group" aria-label="Filter ledger">
                ${[["all", "All"], ["earn", "Earned"], ["spend", "Spent"], ["gold", "Gold ✨"]].map(([k, lbl]) => `<button class="btn btn-sm ${ledgerFilter === k ? "btn-accent" : ""}" type="button" data-tr-led="${k}">${lbl}</button>`).join("")}
              </div>
            </div>
            ${ledgerRows.length
              ? `<ul class="treasury-ledger">${ledgerRows.slice(0, 12).map((e) => `
                <li class="${e.type}">
                  <div>
                    <strong>${esc(e.reason)}</strong>
                    <small class="muted">${esc(fmtTime(e.at))}</small>
                  </div>
                  <span class="mono ${e.type === "earn" ? "is-earn" : "is-spend"}">${e.type === "earn" ? "+" : "−"}${fmt(e.amount)}${e.unit === "gold" ? " ✨" : ""}</span>
                </li>`).join("")}</ul>`
              : `<p class="hint">No matching transactions yet.</p>`}
          </section>
        </div>
      </div>
    `;

    $("#tr-daily", view)?.addEventListener("click", async () => {
      const res = await claimDailyAllowance();
      if (!res.ok) return toast(res.error);
      toast(`+${res.amount} Koban${res.goldBonus ? ` +${res.goldBonus} Gold Koban ✨` : ""} claimed! (Day ${res.streak} streak)`);
      draw();
    });

    $("#tr-forge-1", view)?.addEventListener("click", async () => {
      const res = await forgeGoldKoban(1);
      if (!res.ok) return toast(res.error);
      toast("Forged 1 Gold Koban ✨!");
      draw();
    });

    $("#tr-forge-5", view)?.addEventListener("click", async () => {
      const res = await forgeGoldKoban(5);
      if (!res.ok) return toast(res.error);
      toast("Forged 5 Gold Koban ✨!");
      draw();
    });

    $("#tr-melt-1", view)?.addEventListener("click", async () => {
      const res = await meltGoldKoban(1);
      if (!res.ok) return toast(res.error);
      toast(`Melted 1 Gold Koban into +${res.amount} Koban!`);
      draw();
    });

    $("#tr-dep-mon", view)?.addEventListener("click", async () => {
      const res = await depositWorldMon(250);
      if (!res.ok) return toast(res.error);
      toast(`Deposited 250 Foxhold mon for +${res.kobanGain} Koban!`);
      draw();
    });

    $("#tr-dep-mon-gold", view)?.addEventListener("click", async () => {
      const res = await depositWorldMon(1000);
      if (!res.ok) return toast(res.error);
      toast(`Deposited 1,000 Foxhold mon for +${res.goldGain} Gold Koban ✨!`);
      draw();
    });

    $$("[data-tr-cat]", view).forEach((b) =>
      b.addEventListener("click", () => {
        category = b.dataset.trCat;
        draw();
      })
    );

    $$("[data-tr-buy]", view).forEach((b) =>
      b.addEventListener("click", async () => {
        const res = await buyShopItem(b.dataset.trBuy);
        if (!res.ok) return toast(res.error);
        toast(res.message || "Purchased!");
        draw();
      })
    );

    $$("[data-tr-equip]", view).forEach((b) =>
      b.addEventListener("click", async () => {
        const id = b.dataset.trEquip;
        const nextId = st.equippedTitle === id ? "" : id;
        const res = await equipTitle(nextId);
        if (!res.ok) return toast(res.error);
        toast(nextId ? "Title equipped!" : "Title unequipped.");
        draw();
      })
    );

    $$("[data-tr-theme]", view).forEach((b) =>
      b.addEventListener("click", () => {
        settings.theme = `preset:${b.dataset.trTheme}`;
        saveSettings();
        toast("Theme applied!");
        draw();
      })
    );

    $$("[data-tr-coat]", view).forEach((b) =>
      b.addEventListener("click", async () => {
        await setFur(b.dataset.trCoat);
        toast("Your fox is wearing the new coat!");
        draw();
      })
    );

    $$("[data-tr-cursor]", view).forEach((b) =>
      b.addEventListener("click", () => {
        settings.cursor = b.dataset.trCursor;
        saveSettings();
        toast("Cursor equipped!");
        draw();
      })
    );

    $$("[data-tr-wall]", view).forEach((b) =>
      b.addEventListener("click", () => {
        settings.wallpaper = b.dataset.trWall;
        saveSettings();
        applyDecor(settings);
        toast("Wallpaper applied!");
        draw();
      })
    );

    $$("[data-tr-bounty]", view).forEach((b) =>
      b.addEventListener("click", async () => {
        const res = await claimBounty(b.dataset.trBounty);
        if (!res.ok) return toast(res.error);
        const { rewardKoban, rewardGold, name } = res.bounty;
        toast(`Claimed ${name}: ${rewardKoban ? `+${rewardKoban} Koban` : ""}${rewardKoban && rewardGold ? " " : ""}${rewardGold ? `+${rewardGold} Gold Koban ✨` : ""}`);
        draw();
      })
    );

    $("#tr-spin-koban", view)?.addEventListener("click", async () => {
      const res = await spinTreasuryWheel("koban");
      if (!res.ok) return toast(res.error);
      lastWheelPrize = `You spun: ${res.prize}`;
      toast(res.prize);
      draw();
    });

    $("#tr-spin-gold", view)?.addEventListener("click", async () => {
      const res = await spinTreasuryWheel("gold");
      if (!res.ok) return toast(res.error);
      lastWheelPrize = `Golden Spin: ${res.prize}`;
      toast(res.prize);
      draw();
    });

    $$("[data-tr-wager]", view).forEach((b) =>
      b.addEventListener("click", async () => {
        const res = await placeReadingWager(Number(b.dataset.trWager));
        if (!res.ok) return toast(res.error);
        toast(`Wager placed! Read 15 pages today to win ${Number(b.dataset.trWager) * 2} Koban.`);
        draw();
      })
    );

    $("#tr-wager-settle", view)?.addEventListener("click", async () => {
      const res = await settleReadingWager();
      if (!res.ok) return toast(res.error);
      toast(`Wager won! +${res.payout} Koban!`);
      draw();
    });

    $$("[data-tr-milestone]", view).forEach((b) =>
      b.addEventListener("click", async () => {
        const res = await claimMilestone(b.dataset.trMilestone);
        if (!res.ok) return toast(res.error);
        const { rewardKoban, rewardGold, name } = res.milestone;
        toast(`Milestone ${name}: ${rewardKoban ? `+${rewardKoban} Koban` : ""}${rewardKoban && rewardGold ? " " : ""}${rewardGold ? `+${rewardGold} Gold Koban ✨` : ""}`);
        draw();
      })
    );

    $$("[data-tr-side]", view).forEach((b) =>
      b.addEventListener("click", () => {
        flipSide = b.dataset.trSide;
        draw();
      })
    );

    $$("[data-tr-flip]", view).forEach((b) =>
      b.addEventListener("click", async () => {
        const res = await playCoinFlip(flipSide, Number(b.dataset.trFlip), "koban");
        if (!res.ok) return toast(res.error);
        const iconSide = res.outcome === "fox" ? "🦊 Fox" : "🌙 Moon";
        lastFlipText = res.won ? `Landed on ${iconSide} — you won +${res.payout} Koban!` : `Landed on ${iconSide} — better luck next flip.`;
        toast(lastFlipText);
        draw();
      })
    );

    $("#tr-flip-gold", view)?.addEventListener("click", async () => {
      const res = await playCoinFlip(flipSide, 1, "gold");
      if (!res.ok) return toast(res.error);
      const iconSide = res.outcome === "fox" ? "🦊 Fox" : "🌙 Moon";
      lastFlipText = res.won ? `Landed on ${iconSide} — you won +${res.payout} Gold Koban ✨!` : `Landed on ${iconSide} — better luck next flip.`;
      toast(lastFlipText);
      draw();
    });

    $("#tr-code-form", view)?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = $("#tr-code-in", view);
      const res = await redeemKobanCode(input?.value || "");
      if (!res.ok) return toast(res.error);
      const { koban, gold } = res.reward;
      toast(`Redeemed ${res.code}: ${koban ? `+${koban} Koban` : ""}${koban && gold ? " " : ""}${gold ? `+${gold} Gold Koban ✨` : ""}`);
      draw();
    });

    $$("[data-tr-led]", view).forEach((b) =>
      b.addEventListener("click", () => {
        ledgerFilter = b.dataset.trLed;
        draw();
      })
    );
  };

  await draw();
  const onUpdate = () => { if (view.isConnected) draw(); };
  document.addEventListener("kitsune:currency", onUpdate);
  return () => document.removeEventListener("kitsune:currency", onUpdate);
}
