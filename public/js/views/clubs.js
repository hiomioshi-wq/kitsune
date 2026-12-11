// Clubs & Club Wars (#clubs): join or found a reading club, upgrade facilities,
// recruit companions, and battle rival clubs in multi-round territory Club Wars.
import { $, $$, esc, icon, toast, today } from "../util.js";
import { setCrumbs } from "../main.js";
import { loadCurrency } from "../currency.js";
import {
  WAR_TIERS,
  WAR_MOVES,
  WAR_TERRITORIES,
  CLUB_FACILITIES,
  CLUB_MISSIONS,
  CLUB_RELICS,
  CLUB_BOSSES,
  CLUB_ACHIEVEMENTS,
  RECRUITABLE_MEMBERS,
  loadClubsState,
  getClub,
  getClubPower,
  xpNeededForLevel,
  joinClub,
  createCustomClub,
  leaveClub,
  donateKobanToClub,
  upgradeFacility,
  recruitMember,
  postClubMessage,
  claimDailyCheckin,
  getReadingStatsSummary,
  startClubWar,
  executeWarAction,
  triggerReadingSurge,
  activateWarBannerBuff,
  claimWarRewards,
  forfeitWar,
  clubInviteUrl,
  decodeClubInvite,
  joinClubFromInvite,
  contributeClubProgress,
  syncLibraryProgressToClub,
  progressReceiptUrl,
  decodeProgressReceipt,
  importProgressReceipt,
  claimClubMission,
  toggleMemberActive,
  getLeagueTier,
  getWarMvp,
  useWarSmokeBomb,
  useWarLanternFlare,
  unlockClubRelic,
  startBossRaid,
  attackBossRaid,
  claimBossReward,
  onClubsSync,
  trainClubMember,
  startSeasonCup,
  fightSeasonCupMatch,
  claimWeeklyDividend,
  claimClubAchievement,
  updateClubProfile,
  applyP2pWarSupport,
  clubChallengeUrl,
  decodeClubChallenge,
  acceptClubChallenge,
} from "../clubs-data.js";

async function copyText(text, label = "Link copied!") {
  try {
    await navigator.clipboard.writeText(text);
    toast(label);
    return true;
  } catch {
    toast("Copy ready in the box below.");
    return false;
  }
}

const EMBLEMS = ["🦊", "🏮", "⚓", "🦉", "⚔️", "📚", "🌸", "🔥", "🌙", "👑"];
const COLORS = ["#ff7a59", "#f4c44e", "#4fe0b5", "#a970ff", "#638cff", "#f26b8a"];
const SPECIALTIES = [
  ["surge", "Reading Surge (+20%)"],
  ["attack", "Raid Attack (+20%)"],
  ["ambush", "Ink Ambush (+20%)"],
  ["defense", "Territory Shield (+20%)"],
  ["rewards", "War Rewards (+20%)"],
];

const fmt = (n) => Number(n || 0).toLocaleString();

export async function render(view, _n, params = []) {
  let tab = ["overview", "war", "browse", "league"].includes(params[0]) ? params[0] : "overview";
  let pendingInvite = params[0] === "join" && params[1] ? decodeClubInvite(params[1]) : null;
  let pendingReceipt = params[0] === "sync" && params[1] ? decodeProgressReceipt(params[1]) : null;
  let pendingChallenge = params[0] === "challenge" && params[1] ? decodeClubInvite(params[1]) : null;
  let lastReceiptUrl = "";
  let inviteOpen = false;
  let warTierId = "ranked";
  let warRivalId = "";
  let createOpen = false;
  let createEmblem = EMBLEMS[0];
  let createColor = COLORS[0];

  const draw = async () => {
    const [st, cur, readSum] = await Promise.all([
      loadClubsState(),
      loadCurrency(),
      getReadingStatsSummary(),
    ]);
    const club = getClub(st);
    if (!club && tab === "overview" && !st.activeWar) {
      // Keep overview accessible with onboarding, or show war if active
    }
    setCrumbs([["Clubs & Club Wars", "clubs"], ...(tab !== "overview" ? [[tab[0].toUpperCase() + tab.slice(1), `clubs/${tab}`]] : [])]);

    const rivals = st.clubs.filter((c) => c.id !== club?.id);
    if (!warRivalId || !rivals.some((c) => c.id === warRivalId)) {
      warRivalId = rivals[0]?.id || "";
    }

    const tabsHtml = [
      ["overview", "My Club", club ? club.emblem : "🏠"],
      ["war", st.activeWar ? "Club War · LIVE" : "Club Wars", "⚔️"],
      ["browse", "Clubs Directory", "📚"],
      ["league", "League & History", "🏆"],
    ].map(([id, label, em]) =>
      `<button type="button" class="cl-tab${tab === id ? " on" : ""}" data-tab="${id}"><span>${em}</span> ${esc(label)}</button>`
    ).join("");

    view.innerHTML = `
      <div class="cl-page">
        <header class="cl-hero">
          <div class="cl-hero-main">
            <span class="cl-kicker">${icon("fire")} Kitsune Clubs &amp; Club Wars</span>
            <h1>${club ? `${esc(club.emblem)} [${esc(club.tag)}] ${esc(club.name)}` : "Clubs & Club Wars"}</h1>
            <p class="cl-sub">${club ? esc(club.motto) : "Join a reading club or found your own, upgrade your hall, and battle rival clubs for Koban &amp; League Glory."}</p>
          </div>
          <div class="cl-hero-stats">
            <div class="cl-stat-pill"><span>Koban</span><strong>🪙 ${fmt(cur.balance)}</strong></div>
            ${club ? `
              <div class="cl-stat-pill"><span>League</span><strong>${getLeagueTier(club.rating).icon} ${esc(getLeagueTier(club.rating).name)}</strong></div>
              <div class="cl-stat-pill"><span>Streak</span><strong>🔥 ${st.streak || 0}d</strong></div>
              <div class="cl-stat-pill"><span>Club Power</span><strong>⚡ ${fmt(getClubPower(club))}</strong></div>
              <div class="cl-stat-pill"><span>Rating</span><strong>🏆 ${fmt(club.rating)}</strong></div>
            ` : ""}
            <button type="button" class="btn btn-accent" id="cl-go-war">${st.activeWar ? "Resume War ⚔️" : "Club Wars ⚔️"}</button>
          </div>
        </header>

        <nav class="cl-tabs" aria-label="Clubs sections">${tabsHtml}</nav>
        ${pendingInvite ? `
          <section class="cl-card cl-invite-banner" style="--cl-col:${esc(pendingInvite.color || "#ff7a59")}">
            <div class="cl-row-between">
              <div class="cl-club-head">
                <span class="cl-emblem-lg">${esc(pendingInvite.emblem)}</span>
                <div>
                  <span class="cl-kicker">Club Invite Link</span>
                  <h2 style="margin:2px 0">[${esc(pendingInvite.tag)}] ${esc(pendingInvite.name)}</h2>
                  <small class="muted">Invited by ${esc(pendingInvite.inviter || "a Kitsune reader")} · Lv.${pendingInvite.level || 1} · 🏆 ${fmt(pendingInvite.rating || 1000)} · ${esc(pendingInvite.specialtyLabel || "")}</small>
                </div>
              </div>
              <div class="cl-actions">
                <input class="field" id="cl-inv-name" maxlength="24" placeholder="Your display name" value="You (Reader)" style="width:170px">
                <button type="button" class="btn btn-accent" id="cl-inv-accept">Accept &amp; Join</button>
                <button type="button" class="btn" id="cl-inv-dismiss">Dismiss</button>
              </div>
            </div>
          </section>
        ` : ""}
        ${pendingReceipt ? `
          <section class="cl-card cl-invite-banner">
            <div class="cl-row-between">
              <div>
                <span class="cl-kicker">Clubmate Progress Link</span>
                <h2 style="margin:2px 0">${esc(pendingReceipt.memberName)} contributed +${fmt(pendingReceipt.amount)} Progress</h2>
                <small class="muted">Club: ${esc(pendingReceipt.clubName || pendingReceipt.clubId)}${pendingReceipt.note ? ` · ${esc(pendingReceipt.note)}` : ""}</small>
              </div>
              <div class="cl-actions">
                <button type="button" class="btn btn-accent" id="cl-rec-apply">Apply Progress</button>
                <button type="button" class="btn" id="cl-rec-dismiss">Dismiss</button>
              </div>
            </div>
          </section>
        ` : ""}
        ${pendingChallenge ? `
          <section class="cl-card cl-invite-banner" style="--cl-col:${esc(pendingChallenge.color || "#ff7a59")}">
            <div class="cl-row-between">
              <div class="cl-club-head">
                <span class="cl-emblem-lg">${esc(pendingChallenge.emblem)}</span>
                <div>
                  <span class="cl-kicker">⚔️ Club War Challenge</span>
                  <h2 style="margin:2px 0">[${esc(pendingChallenge.tag)}] ${esc(pendingChallenge.name)} challenges you!</h2>
                  <small class="muted">Power: ⚡ ${fmt(getClubPower(pendingChallenge))} · Rating: 🏆 ${fmt(pendingChallenge.rating || 1000)}</small>
                </div>
              </div>
              <div class="cl-actions">
                <button type="button" class="btn btn-accent" id="cl-chal-accept">Accept Challenge ⚔️</button>
                <button type="button" class="btn" id="cl-chal-dismiss">Dismiss</button>
              </div>
            </div>
          </section>
        ` : ""}
        <div class="cl-body" id="cl-body"></div>
      </div>
    `;

    $("#cl-inv-accept", view)?.addEventListener("click", async () => {
      const name = $("#cl-inv-name", view)?.value || "You (Reader)";
      const res = await joinClubFromInvite(pendingInvite, name);
      if (!res.ok) return toast(res.error);
      pendingInvite = null;
      tab = "overview";
      try { history.replaceState(null, "", "#clubs"); } catch {}
      draw();
    });
    $("#cl-inv-dismiss", view)?.addEventListener("click", () => {
      pendingInvite = null;
      try { history.replaceState(null, "", "#clubs"); } catch {}
      draw();
    });
    $("#cl-rec-apply", view)?.addEventListener("click", async () => {
      const res = await importProgressReceipt(pendingReceipt);
      if (!res.ok) return toast(res.error);
      pendingReceipt = null;
      tab = "overview";
      try { history.replaceState(null, "", "#clubs"); } catch {}
      draw();
    });
    $("#cl-rec-dismiss", view)?.addEventListener("click", () => {
      pendingReceipt = null;
      try { history.replaceState(null, "", "#clubs"); } catch {}
      draw();
    });
    $("#cl-chal-accept", view)?.addEventListener("click", async () => {
      const res = await acceptClubChallenge(pendingChallenge);
      if (!res.ok) return toast(res.error);
      pendingChallenge = null;
      tab = "war";
      try { history.replaceState(null, "", "#clubs/war"); } catch {}
      draw();
    });
    $("#cl-chal-dismiss", view)?.addEventListener("click", () => {
      pendingChallenge = null;
      try { history.replaceState(null, "", "#clubs"); } catch {}
      draw();
    });

    $$(".cl-tab", view).forEach((b) => {
      b.onclick = () => { tab = b.dataset.tab; draw(); };
    });
    $("#cl-go-war", view).onclick = () => { tab = "war"; draw(); };

    const body = $("#cl-body", view);
    if (tab === "overview") renderOverview(body, st, club, cur, readSum, {
      inviteOpen,
      setInviteOpen: (v) => { inviteOpen = v; draw(); },
      lastReceiptUrl,
      setLastReceiptUrl: (v) => { lastReceiptUrl = v; draw(); },
    }, draw, () => { tab = "browse"; createOpen = true; draw(); }, () => { tab = "war"; draw(); });
    else if (tab === "war") renderWar(body, st, club, readSum, { warTierId, warRivalId, setTier: (v) => { warTierId = v; draw(); }, setRival: (v) => { warRivalId = v; draw(); } }, draw, () => { tab = "browse"; draw(); });
    else if (tab === "browse") renderBrowse(body, st, club, { createOpen, setCreateOpen: (v) => { createOpen = v; draw(); }, createEmblem, setEmblem: (v) => { createEmblem = v; draw(); }, createColor, setColor: (v) => { createColor = v; draw(); } }, draw, () => { tab = "overview"; draw(); });
    else renderLeague(body, st, club, draw, () => { tab = "war"; draw(); });
  };

  await draw();
  return onClubsSync(() => { if (view.isConnected) draw(); });
}

function renderOverview(body, st, club, _cur, readSum, uiOpts, draw, goCreate, goWar) {
  if (!club) {
    body.innerHTML = `
      <section class="cl-card cl-onboard">
        <div>
          <h2>Pick Your Banner</h2>
          <p class="muted">You aren't in a club yet! Join one of the 5 Kitsune Clubs below or found your own custom club to unlock Club Wars, Facilities, and Daily Check-In rewards.</p>
        </div>
        <div class="cl-actions">
          <button type="button" class="btn btn-accent" id="cl-open-create">${icon("plus")} Found Custom Club</button>
        </div>
        <div class="cl-grid">
          ${st.clubs.slice(0, 5).map((c) => `
            <article class="cl-club-card" style="--cl-col:${esc(c.color)}">
              <div class="cl-club-head">
                <span class="cl-emblem">${esc(c.emblem)}</span>
                <div>
                  <strong>[${esc(c.tag)}] ${esc(c.name)}</strong>
                  <small>Lv.${c.level} · ⚡ ${fmt(getClubPower(c))} PWR · 🏆 ${fmt(c.rating)}</small>
                </div>
              </div>
              <p class="cl-motto">${esc(c.motto)}</p>
              <div class="cl-perk">${esc(c.specialtyLabel)}</div>
              <button type="button" class="btn btn-sm btn-accent" data-join="${esc(c.id)}">Join Club</button>
            </article>
          `).join("")}
        </div>
      </section>
    `;
    $("#cl-open-create", body).onclick = goCreate;
    $$("[data-join]", body).forEach((b) => {
      b.onclick = async () => {
        const res = await joinClub(b.dataset.join);
        if (!res.ok) toast(res.error);
        draw();
      };
    });
    return;
  }

  const needXp = xpNeededForLevel(club.level || 1);
  const xpPct = Math.min(100, Math.round(((club.xp || 0) / needXp) * 100));
  const checkedIn = st.lastCheckinDay === today();

  body.innerHTML = `
    <div class="cl-two">
      <section class="cl-card" style="--cl-col:${esc(club.color)}">
        <div class="cl-club-banner">
          <div class="cl-emblem-lg">${esc(club.emblem)}</div>
          <div class="cl-club-meta">
            <div class="cl-row-between">
              <h2>[${esc(club.tag)}] ${esc(club.name)}</h2>
              <span class="cl-badge">Lv.${club.level || 1}</span>
            </div>
            <p class="muted" style="margin:4px 0 8px">${esc(club.specialtyLabel)} · Record ${club.wins || 0}W–${club.losses || 0}L</p>
            <div class="cl-xp-bar" title="${club.xp || 0} / ${needXp} Club XP"><i style="width:${xpPct}%"></i></div>
            <small class="muted">${club.xp || 0} / ${needXp} Club XP · Treasury: 🪙 ${fmt(club.treasury || 0)}</small>
          </div>
        </div>

        <div class="cl-actions" style="margin-top:14px">
          <button type="button" class="btn btn-accent" id="cl-checkin" ${checkedIn ? "disabled" : ""}>${checkedIn ? "Checked In Today ✓" : "Daily Check-In (+20 Koban)"}</button>
          <button type="button" class="btn" id="cl-dividend">Weekly Dividend 🪙</button>
          <button type="button" class="btn" id="cl-war-btn">${st.activeWar ? "Go to Active War ⚔️" : "Start Club War ⚔️"}</button>
          <button type="button" class="btn" id="cl-invite-btn">${icon("link")} Invite Link</button>
          <button type="button" class="btn" data-donate="10">Donate 10 🪙</button>
          <button type="button" class="btn" data-donate="25">Donate 25 🪙</button>
          <button type="button" class="btn" data-donate="50">Donate 50 🪙</button>
        </div>

        <form class="cl-chat-form" id="cl-edit-club" style="margin-top:10px">
          <select class="field" id="cl-ed-em" style="max-width:74px" aria-label="Club emblem">
            ${EMBLEMS.map((e) => `<option value="${e}" ${club.emblem === e ? "selected" : ""}>${e}</option>`).join("")}
          </select>
          <input class="field" id="cl-ed-motto" maxlength="80" value="${esc(club.motto)}" placeholder="Club motto..." aria-label="Club motto">
          <button type="submit" class="btn">Save Banner</button>
        </form>

        ${uiOpts.inviteOpen ? `
          <div class="cl-invite-box">
            <label class="muted" for="cl-inv-url">Share this link so anyone can join <strong>${esc(club.name)}</strong>:</label>
            <div class="cl-chat-form">
              <input class="field" id="cl-inv-url" readonly value="${esc(clubInviteUrl(club, club.members.find((m) => m.isPlayer)?.name || "A Clubmate"))}">
              <button type="button" class="btn btn-accent" id="cl-inv-copy">Copy</button>
            </div>
          </div>
        ` : ""}

        <div class="cl-reading-box">
          <div>
            <strong>📚 Library War Link</strong>
            <p class="muted">${readSum.booksInLibrary} books · ${readSum.activeCount} reading · ${readSum.completedCount} finished → <b>+${readSum.readingScore}</b> Reading Surge Score</p>
          </div>
          <span class="cl-badge">${((club.relics || []).includes("rel_sextant") ? 4 : 3) - (st.lastSurgeDay === today() ? st.surgeUsesToday : 0)}/${(club.relics || []).includes("rel_sextant") ? 4 : 3} Surges left</span>
        </div>
      </section>

      <section class="cl-card">
        <div class="cl-row-between">
          <h3>Club Noticeboard</h3>
          <div class="cl-actions">
            <button type="button" class="btn btn-sm btn-accent" id="cl-p2p-btn">Live P2P Sync</button>
            <a class="btn btn-sm" href="#plus/club">P2P Book Club</a>
            <a class="btn btn-sm" href="#plus/chat">Live Chat</a>
          </div>
        </div>
        <div id="cl-p2p-box" hidden class="cl-invite-box"></div>
        <form class="cl-chat-form" id="cl-chat-f">
          <input class="field" id="cl-chat-i" maxlength="160" placeholder="Post a battle cry or club note...">
          <button class="btn btn-accent" type="submit">Post</button>
        </form>
        <div class="cl-feed">
          ${st.feed.slice(0, 8).map((f) => `
            <div class="cl-feed-item">
              <strong>${esc(f.author)}</strong>
              <span>${esc(f.text)}</span>
            </div>
          `).join("")}
        </div>
      </section>
    </div>

    <section class="cl-card cl-progress-card">
      <div class="cl-row-between">
        <div>
          <h3>📈 Club Progress &amp; Milestones</h3>
          <p class="muted" style="margin:2px 0 0">Every contribution advances the club goal. Clearing a milestone awards <b>+50 Koban</b>, <b>+40 Treasury</b> &amp; <b>+60 Club XP</b>.</p>
        </div>
        <span class="cl-badge">🏆 ${club.progress?.milestonesCleared || 0} Milestones Cleared</span>
      </div>
      <div>
        <div class="cl-xp-bar" style="height:12px"><i style="width:${Math.min(100, Math.round(((club.progress?.current || 0) / Math.max(1, club.progress?.target || 100)) * 100))}%"></i></div>
        <div class="cl-row-between" style="font-size:13px;margin-top:4px">
          <span><strong>${fmt(club.progress?.current || 0)}</strong> / ${fmt(club.progress?.target || 100)} Progress Pts</span>
          <span class="muted">Total Club Contributed: ${fmt(club.progress?.totalContributed || 0)} pts</span>
        </div>
      </div>
      <div class="cl-actions">
        <button type="button" class="btn btn-accent" id="cl-sync-lib">📚 Sync Library Reading</button>
        <button type="button" class="btn" data-contrib="10" data-src="Pages Read">+10 Pages</button>
        <button type="button" class="btn" data-contrib="25" data-src="Chapter Finished">+25 Chapter</button>
        <button type="button" class="btn" data-contrib="50" data-src="Volume Finished">+50 Volume</button>
      </div>
      <form class="cl-chat-form" id="cl-contrib-f">
        <input class="field" id="cl-contrib-amt" type="number" min="1" max="500" value="15" style="max-width:110px" aria-label="Progress points">
        <input class="field" id="cl-contrib-note" maxlength="60" placeholder="Optional note (e.g. Ch. 12 of Blackwood)" aria-label="Contribution note">
        <button type="submit" class="btn btn-accent">Contribute</button>
      </form>
      ${uiOpts.lastReceiptUrl ? `
        <div class="cl-invite-box">
          <label class="muted" for="cl-rec-url">Share your progress link with clubmates so they can sync your contribution:</label>
          <div class="cl-chat-form">
            <input class="field" id="cl-rec-url" readonly value="${esc(uiOpts.lastReceiptUrl)}">
            <button type="button" class="btn btn-accent" id="cl-rec-copy">Copy Link</button>
          </div>
        </div>
      ` : ""}
      <div class="cl-contrib-list">
        ${club.members.slice().sort((a, b) => (b.contrib || 0) - (a.contrib || 0)).slice(0, 5).map((m, idx) => `
          <span class="cl-badge">${idx === 0 && (m.contrib || 0) > 0 ? "👑 " : ""}${esc(m.emblem)} ${esc(m.name)}: ${fmt(m.contrib || 0)} pts</span>
        `).join("")}
      </div>
    </section>

    <section class="cl-card">
      <div class="cl-row-between">
        <h3>Club Facilities</h3>
        <span class="muted">Upgrade using Club Treasury (🪙 ${fmt(club.treasury || 0)})</span>
      </div>
      <div class="cl-grid-4">
        ${CLUB_FACILITIES.map((f) => {
          const lv = club.facilities?.[f.id] || 1;
          const max = lv >= f.maxLevel;
          const cost = f.baseCost * lv;
          return `
            <article class="cl-mini-card">
              <div class="cl-row-between">
                <strong>${f.icon} ${esc(f.name)}</strong>
                <span class="cl-badge">Lv.${lv}/${f.maxLevel}</span>
              </div>
              <p class="muted">${esc(f.desc)}</p>
              <button type="button" class="btn btn-sm${max ? "" : " btn-accent"}" data-fac="${f.id}" ${max ? "disabled" : ""}>
                ${max ? "Maxed ✓" : `Upgrade (${cost} 🪙)`}
              </button>
            </article>
          `;
        }).join("")}
      </div>
    </section>

    <section class="cl-card">
      <div class="cl-row-between">
        <h3>🏺 Club Armory &amp; Relics</h3>
        <span class="muted">Permanent club-wide perks · Treasury: 🪙 ${fmt(club.treasury || 0)}</span>
      </div>
      <div class="cl-grid-4">
        ${CLUB_RELICS.map((r) => {
          const owned = (club.relics || []).includes(r.id);
          return `
            <article class="cl-mini-card${owned ? " cl-mission-ready" : ""}">
              <div class="cl-row-between">
                <strong>${r.icon} ${esc(r.name)}</strong>
                <span class="cl-badge">${owned ? "Unlocked ✓" : `${r.cost} 🪙`}</span>
              </div>
              <p class="muted">${esc(r.desc)}</p>
              <button type="button" class="btn btn-sm${owned ? "" : " btn-accent"}" data-relic="${r.id}" ${owned ? "disabled" : ""}>
                ${owned ? "Active ✓" : `Unlock (${r.cost} 🪙)`}
              </button>
            </article>
          `;
        }).join("")}
      </div>
    </section>

    <section class="cl-card">
      <div class="cl-row-between">
        <h3>🎯 Daily Club Missions</h3>
        <span class="muted">Complete missions to earn Koban, Treasury &amp; Club XP</span>
      </div>
      <div class="cl-grid">
        ${CLUB_MISSIONS.map((m) => {
          const prog = Math.min(m.target, st.missions?.progress?.[m.id] || 0);
          const claimed = !!st.missions?.claimed?.[m.id];
          const ready = prog >= m.target && !claimed;
          const pct = Math.round((prog / m.target) * 100);
          return `
            <article class="cl-mini-card${ready ? " cl-mission-ready" : ""}">
              <div class="cl-row-between">
                <strong>${m.icon} ${esc(m.name)}</strong>
                <span class="cl-badge">${prog}/${m.target}</span>
              </div>
              <p class="muted">${esc(m.desc)}</p>
              <div class="cl-xp-bar"><i style="width:${pct}%"></i></div>
              <div class="cl-row-between" style="margin-top:4px">
                <small class="muted">+${m.koban} 🪙 · +${m.xp} XP</small>
                <button type="button" class="btn btn-sm${ready ? " btn-accent" : ""}" data-mission="${m.id}" ${ready ? "" : "disabled"}>
                  ${claimed ? "Claimed ✓" : ready ? "Claim" : "In Progress"}
                </button>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    </section>

    <div class="cl-two">
      <section class="cl-card">
        <div class="cl-row-between">
          <h3>War Squad &amp; Roster (${club.members.filter((m) => m.active !== false).length}/4 Active)</h3>
          <span class="muted">⚡ ${fmt(getClubPower(club))} PWR</span>
        </div>
        <div class="cl-roster">
          ${club.members.map((m) => {
            const on = m.active !== false;
            return `
              <div class="cl-member">
                <span class="cl-member-em">${esc(m.emblem)}</span>
                <div style="flex:1">
                  <strong>${esc(m.name)}</strong>
                  <small class="muted">${esc(m.role)} · ⚡ ${m.power} PWR · 📈 ${fmt(m.contrib || 0)} pts</small>
                </div>
                <button type="button" class="btn btn-sm" data-train="${esc(m.id)}" title="Train +2 PWR (30 Club Treasury)">+2 ⚡</button>
                <button type="button" class="btn btn-sm${on ? " btn-accent" : ""}" data-squad="${esc(m.id)}">
                  ${on ? "Active ✓" : "Bench"}
                </button>
              </div>
            `;
          }).join("")}
        </div>
      </section>

      <section class="cl-card">
        <h3>Recruit Companions</h3>
        <div class="cl-roster">
          ${RECRUITABLE_MEMBERS.map((r) => {
            const owned = club.members.some((m) => m.id === r.id || m.name === r.name);
            return `
              <div class="cl-member cl-recruit">
                <span class="cl-member-em">${esc(r.emblem)}</span>
                <div style="flex:1">
                  <strong>${esc(r.name)}</strong>
                  <small class="muted">${esc(r.role)} · ⚡ ${r.power} PWR</small>
                </div>
                <button type="button" class="btn btn-sm${owned ? "" : " btn-accent"}" data-recruit="${r.id}" ${owned ? "disabled" : ""}>
                  ${owned ? "Joined" : `${r.cost} 🪙`}
                </button>
              </div>
            `;
          }).join("")}
        </div>
      </section>
    </div>
  `;

  $("#cl-checkin", body).onclick = async () => {
    const res = await claimDailyCheckin();
    if (!res.ok) toast(res.error);
    draw();
  };
  $("#cl-dividend", body).onclick = async () => {
    const res = await claimWeeklyDividend();
    if (!res.ok) toast(res.error);
    draw();
  };
  $("#cl-edit-club", body).onsubmit = async (e) => {
    e.preventDefault();
    const res = await updateClubProfile({
      emblem: $("#cl-ed-em", body).value,
      motto: $("#cl-ed-motto", body).value,
    });
    if (!res.ok) toast(res.error);
    draw();
  };
  $("#cl-war-btn", body).onclick = goWar;
  $("#cl-p2p-btn", body)?.addEventListener("click", async () => {
    const box = $("#cl-p2p-box", body);
    if (!box) return;
    box.hidden = !box.hidden;
    if (box.hidden || box.dataset.wired) return;
    box.dataset.wired = "1";
    const { connectUi } = await import("../plus/social.js");
    const { encodeClubInvite, encodeProgressReceipt } = await import("../clubs-data.js");
    connectUi(box, (link) => {
      const renderP2p = () => {
        box.innerHTML = `
          <div class="cl-row-between">
            <strong>🟢 Live Clubmate Connected</strong>
            <div class="cl-actions">
              <button type="button" class="btn btn-sm btn-accent" id="cl-p2p-inv">Send Club Invite</button>
              <button type="button" class="btn btn-sm" id="cl-p2p-prog">Share +15 Progress</button>
              <button type="button" class="btn btn-sm" id="cl-p2p-war">Send War Support</button>
            </div>
          </div>
          <form class="cl-chat-form" id="cl-p2p-chat">
            <input class="field" id="cl-p2p-msg" maxlength="160" placeholder="Send live message to clubmate...">
            <button type="submit" class="btn btn-sm btn-accent">Send</button>
          </form>
        `;
        $("#cl-p2p-inv", box).onclick = () => {
          link.send("invite", { tok: encodeClubInvite(club, club.members.find((m) => m.isPlayer)?.name || "Clubmate") });
          toast("Club invite sent over P2P!");
        };
        $("#cl-p2p-prog", box).onclick = async () => {
          const me = club.members.find((m) => m.isPlayer)?.name || "Clubmate";
          const res = await contributeClubProgress({ amount: 15, source: "P2P Club Sync" });
          if (res.ok) {
            link.send("prog", { tok: encodeProgressReceipt({ clubId: club.id, clubName: club.name, memberName: me, amount: res.pts, note: "P2P Live Sync" }) });
            toast("Progress synced to clubmate!");
          }
        };
        $("#cl-p2p-war", box).onclick = () => {
          const me = club.members.find((m) => m.isPlayer)?.name || "Clubmate";
          link.send("war-boost", { from: me });
          toast("War Support sent to clubmate!");
        };
        $("#cl-p2p-chat", box).onsubmit = async (e) => {
          e.preventDefault();
          const txt = $("#cl-p2p-msg", box).value.trim();
          if (!txt) return;
          link.send("msg", { text: txt, from: club.members.find((m) => m.isPlayer)?.name || "Clubmate" });
          await postClubMessage(`[P2P] ${txt}`);
          $("#cl-p2p-msg", box).value = "";
        };
      };
      link.on("invite", async (m) => {
        const inv = decodeClubInvite(m.tok);
        if (inv) {
          await joinClubFromInvite(inv);
          draw();
        }
      }).on("prog", async (m) => {
        const rec = decodeProgressReceipt(m.tok);
        if (rec) {
          await importProgressReceipt(rec);
          draw();
        }
      }).on("war-boost", async (m) => {
        const res = await applyP2pWarSupport(m.from || "Clubmate");
        if (res.ok) draw();
      }).on("msg", async (m) => {
        await postClubMessage(`[${m.from || "Clubmate"}] ${m.text || ""}`);
        toast(`${m.from || "Clubmate"}: ${m.text || ""}`);
      });
      renderP2p();
    });
  });
  $("#cl-invite-btn", body).onclick = async () => {
    const url = clubInviteUrl(club, club.members.find((m) => m.isPlayer)?.name || "A Clubmate");
    await copyText(url, "Club invite link copied!");
    uiOpts.setInviteOpen(!uiOpts.inviteOpen);
  };
  $("#cl-inv-copy", body)?.addEventListener("click", async () => {
    const inp = $("#cl-inv-url", body);
    inp?.select();
    await copyText(inp?.value || "", "Club invite link copied!");
  });
  $("#cl-sync-lib", body)?.addEventListener("click", async () => {
    const res = await syncLibraryProgressToClub();
    if (!res.ok) return toast(res.error);
    uiOpts.setLastReceiptUrl(progressReceiptUrl({
      clubId: club.id,
      clubName: club.name,
      memberName: club.members.find((m) => m.isPlayer)?.name || "Clubmate",
      amount: res.pts,
      note: "Library Reading Sync",
    }));
  });
  $$("[data-contrib]", body).forEach((b) => {
    b.onclick = async () => {
      const res = await contributeClubProgress({ amount: Number(b.dataset.contrib), source: b.dataset.src });
      if (!res.ok) return toast(res.error);
      uiOpts.setLastReceiptUrl(progressReceiptUrl({
        clubId: club.id,
        clubName: club.name,
        memberName: club.members.find((m) => m.isPlayer)?.name || "Clubmate",
        amount: res.pts,
        note: b.dataset.src,
      }));
    };
  });
  $("#cl-contrib-f", body)?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const amt = Number($("#cl-contrib-amt", body).value || 15);
    const note = $("#cl-contrib-note", body).value.trim();
    const res = await contributeClubProgress({ amount: amt, source: "Reading Progress", note });
    if (!res.ok) return toast(res.error);
    uiOpts.setLastReceiptUrl(progressReceiptUrl({
      clubId: club.id,
      clubName: club.name,
      memberName: club.members.find((m) => m.isPlayer)?.name || "Clubmate",
      amount: res.pts,
      note: note || "Reading Progress",
    }));
  });
  $("#cl-rec-copy", body)?.addEventListener("click", async () => {
    const inp = $("#cl-rec-url", body);
    inp?.select();
    await copyText(inp?.value || "", "Progress share link copied!");
  });
  $$("[data-donate]", body).forEach((b) => {
    b.onclick = async () => {
      const res = await donateKobanToClub(Number(b.dataset.donate));
      if (!res.ok) toast(res.error);
      draw();
    };
  });
  $$("[data-relic]", body).forEach((b) => {
    b.onclick = async () => {
      const res = await unlockClubRelic(b.dataset.relic);
      if (!res.ok) toast(res.error);
      draw();
    };
  });
  $$("[data-mission]", body).forEach((b) => {
    b.onclick = async () => {
      const res = await claimClubMission(b.dataset.mission);
      if (!res.ok) toast(res.error);
      draw();
    };
  });
  $$("[data-train]", body).forEach((b) => {
    b.onclick = async () => {
      const res = await trainClubMember(b.dataset.train);
      if (!res.ok) toast(res.error);
      draw();
    };
  });
  $$("[data-squad]", body).forEach((b) => {
    b.onclick = async () => {
      const res = await toggleMemberActive(b.dataset.squad);
      if (!res.ok) toast(res.error);
      draw();
    };
  });
  $$("[data-fac]", body).forEach((b) => {
    b.onclick = async () => {
      const res = await upgradeFacility(b.dataset.fac);
      if (!res.ok) toast(res.error);
      draw();
    };
  });
  $$("[data-recruit]", body).forEach((b) => {
    b.onclick = async () => {
      const res = await recruitMember(b.dataset.recruit);
      if (!res.ok) toast(res.error);
      draw();
    };
  });
  $("#cl-chat-f", body).onsubmit = async (e) => {
    e.preventDefault();
    const inp = $("#cl-chat-i", body);
    const res = await postClubMessage(inp.value);
    if (!res.ok) return toast(res.error);
    draw();
  };
}

function renderWar(body, st, club, readSum, opts, draw, goBrowse) {
  if (!club) {
    body.innerHTML = `
      <section class="cl-card">
        <h2>Join a Club to Enter Club Wars</h2>
        <p class="muted">You need a club banner before you can declare war on rival clubs.</p>
        <button type="button" class="btn btn-accent" id="cl-pick-club">Browse Clubs</button>
      </section>
    `;
    $("#cl-pick-club", body).onclick = goBrowse;
    return;
  }

  const war = st.activeWar;
  if (!war) {
    const rivals = st.clubs.filter((c) => c.id !== club.id);
    const selRival = rivals.find((c) => c.id === opts.warRivalId) || rivals[0];
    const selTier = WAR_TIERS.find((t) => t.id === opts.warTierId) || WAR_TIERS[1];

    body.innerHTML = `
      <section class="cl-card">
        <h2>Declare a Club War</h2>
        <p class="muted">Choose a war tier and a rival club. Capture 3 Foxhold territories across tactical rounds using your club's power and your real reading progress!</p>

        <h3 style="margin-top:16px">1. Select War Tier</h3>
        <div class="cl-grid">
          ${WAR_TIERS.map((t) => `
            <button type="button" class="cl-tier-card${t.id === selTier.id ? " on" : ""}" data-tier="${t.id}">
              <div class="cl-row-between">
                <strong>${esc(t.name)}</strong>
                <span class="cl-badge">${t.rounds} Rounds</span>
              </div>
              <p class="muted">${esc(t.desc)}</p>
              <small>Win: <b>+${t.kobanWin} 🪙</b>${t.goldWin ? ` + <b>${t.goldWin} Gold Koban ✨</b>` : ""} · +${t.xpWin} Club XP</small>
            </button>
          `).join("")}
        </div>

        <h3 style="margin-top:18px">2. Select Rival Club</h3>
        <div class="cl-grid">
          ${rivals.map((r) => {
            const h2h = (st.warHistory || []).filter((w) => w.rivalClub === r.name);
            const h2hW = h2h.filter((w) => w.won).length;
            const h2hL = h2h.length - h2hW;
            return `
            <button type="button" class="cl-tier-card${r.id === selRival?.id ? " on" : ""}" data-rival="${esc(r.id)}">
              <div class="cl-row-between">
                <strong>${esc(r.emblem)} [${esc(r.tag)}] ${esc(r.name)}</strong>
                <span class="cl-badge">⚡ ${fmt(getClubPower(r))}</span>
              </div>
              <p class="muted">${esc(r.specialtyLabel)}</p>
              <small>Rating ${fmt(r.rating)} · ${r.wins || 0}W–${r.losses || 0}L${h2h.length ? ` · H2H ${h2hW}W–${h2hL}L` : ""}</small>
            </button>
          `; }).join("")}
        </div>

        <div class="cl-actions" style="margin-top:18px">
          <button type="button" class="btn btn-accent" id="cl-start-war">⚔️ Declare ${esc(selTier.name)} vs ${esc(selRival?.name || "Rival")}</button>
          <button type="button" class="btn" id="cl-copy-chal">${icon("link")} Copy Challenge Link</button>
        </div>
      </section>

      <section class="cl-card" style="margin-top:14px">
        <div class="cl-row-between">
          <div>
            <h2>🐉 Club Boss Raid</h2>
            <p class="muted">Team up with your War Squad to defeat colossal bosses for Koban, Gold Koban, and Club Progress!</p>
          </div>
          <span class="cl-badge">Cleared: ${st.bossesCleared || 0}</span>
        </div>
        ${!st.bossRaid ? `
          <div class="cl-grid">
            ${CLUB_BOSSES.map((b) => `
              <article class="cl-mini-card">
                <div class="cl-row-between">
                  <strong>${b.emblem} ${esc(b.name)}</strong>
                  <span class="cl-badge">${b.maxHp} HP</span>
                </div>
                <p class="muted">${esc(b.desc)}</p>
                <small>Reward: <b>+${b.koban} 🪙</b>${b.gold ? ` + <b>${b.gold} Gold Koban ✨</b>` : ""} · +${b.prog} Progress</small>
                <button type="button" class="btn btn-sm btn-accent" data-boss="${b.id}">Summon Boss</button>
              </article>
            `).join("")}
          </div>
        ` : (() => {
          const r = st.bossRaid;
          const hpPct = Math.round((r.hp / Math.max(1, r.maxHp)) * 100);
          return `
            <div class="cl-boss-box">
              <div class="cl-row-between">
                <h3>${esc(r.emblem)} ${esc(r.name)}</h3>
                <span class="cl-badge">${r.hp} / ${r.maxHp} HP</span>
              </div>
              <div class="cl-xp-bar" style="height:12px"><i style="width:${hpPct}%;background:#e05263"></i></div>
              <div class="cl-actions">
                ${r.defeated ? `
                  <button type="button" class="btn btn-accent" id="cl-boss-claim">🏆 Claim Boss Rewards</button>
                ` : `
                  <button type="button" class="btn btn-accent" id="cl-boss-squad" ${r.strikesLeft <= 0 ? "disabled" : ""}>⚔️ Squad Strike (${r.strikesLeft} left)</button>
                  <button type="button" class="btn" id="cl-boss-read">📚 Reading Strike (+1 Strike)</button>
                  <button type="button" class="btn" id="cl-boss-koban">🪙 Heavy Strike (20 🪙)</button>
                `}
              </div>
              <div class="cl-war-log">
                ${r.log.slice(0, 6).map((l) => `<div class="cl-log-line">${esc(l)}</div>`).join("")}
              </div>
            </div>
          `;
        })()}
      </section>
    `;

    $$("[data-boss]", body).forEach((b) => {
      b.onclick = async () => {
        const res = await startBossRaid(b.dataset.boss);
        if (!res.ok) toast(res.error);
        draw();
      };
    });
    $("#cl-boss-squad", body)?.addEventListener("click", async () => {
      const res = await attackBossRaid("squad");
      if (!res.ok) toast(res.error);
      draw();
    });
    $("#cl-boss-read", body)?.addEventListener("click", async () => {
      const res = await attackBossRaid("reading");
      if (!res.ok) toast(res.error);
      draw();
    });
    $("#cl-boss-koban", body)?.addEventListener("click", async () => {
      const res = await attackBossRaid("koban");
      if (!res.ok) toast(res.error);
      draw();
    });
    $("#cl-boss-claim", body)?.addEventListener("click", async () => {
      const res = await claimBossReward();
      if (!res.ok) toast(res.error);
      draw();
    });

    $$("[data-tier]", body).forEach((b) => { b.onclick = () => opts.setTier(b.dataset.tier); });
    $$("[data-rival]", body).forEach((b) => { b.onclick = () => opts.setRival(b.dataset.rival); });
    $("#cl-start-war", body).onclick = async () => {
      const res = await startClubWar({ tierId: selTier.id, rivalId: selRival?.id });
      if (!res.ok) toast(res.error);
      draw();
    };
    $("#cl-copy-chal", body)?.addEventListener("click", async () => {
      const url = clubChallengeUrl(club, club.members.find((m) => m.isPlayer)?.name || "Challenger");
      await copyText(url, "War Challenge link copied!");
    });
    return;
  }

  const rival = getClub(st, war.rivalClubId) || { name: "Rival Club", tag: "RIV", emblem: "⚔️", color: "#888" };
  const maxSurges = (club.relics || []).includes("rel_sextant") ? 4 : 3;
  const surgesLeft = Math.max(0, maxSurges - (st.lastSurgeDay === today() ? st.surgeUsesToday : 0));

  body.innerHTML = `
    <section class="cl-card cl-war-board">
      <div class="cl-war-scorebar">
        <div class="cl-war-side">
          <span class="cl-emblem-lg">${esc(club.emblem)}</span>
          <div>
            <strong>[${esc(club.tag)}] ${esc(club.name)}</strong>
            <div class="cl-score-num">${fmt(war.myScore)}</div>
          </div>
        </div>
        <div class="cl-war-center">
          <span class="cl-badge">${esc(war.tierName)}</span>
          <strong>${war.finished ? "WAR COMPLETE" : `Round ${war.round} / ${war.roundsTotal}`}</strong>
          <small>⚡ Energy: ${war.energy} / ${war.maxEnergy}${war.bannerBuff ? " · 🚩 +25% Buff" : ""}</small>
        </div>
        <div class="cl-war-side cl-war-right">
          <div>
            <strong>[${esc(rival.tag)}] ${esc(rival.name)}</strong>
            <div class="cl-score-num">${fmt(war.rivalScore)}</div>
          </div>
          <span class="cl-emblem-lg">${esc(rival.emblem)}</span>
        </div>
      </div>

      ${war.finished ? (() => {
        const mvp = getWarMvp(war, club);
        return `
        <div class="cl-war-result ${war.winner === "me" ? "win" : "loss"}">
          <div>
            <h2>${war.winner === "me" ? "🏆 Club War Victory!" : "💀 Club War Defeat"}</h2>
            <p>Final Score: <b>${fmt(war.myScore)}</b> vs <b>${fmt(war.rivalScore)}</b> (includes +25 bonus per controlled territory).${mvp ? ` · 🌟 War MVP: <b>${esc(mvp.name)}</b> (${mvp.pts} pts)` : ""}</p>
          </div>
          <div class="cl-actions">
            <button type="button" class="btn" id="cl-copy-war">Copy Summary</button>
            <button type="button" class="btn btn-accent" id="cl-claim-war">Claim War Rewards</button>
          </div>
        </div>
      `; })() : ""}

      <div class="cl-territories">
        ${war.territories.map((t) => {
          const total = Math.max(1, t.myPts + t.rivalPts);
          const pct = Math.round((t.myPts / total) * 100);
          const sel = war.selectedTerritory === t.id;
          const ctrl = t.myPts > t.rivalPts;
          const meta = WAR_TERRITORIES.find((w) => w.id === t.id);
          return `
            <button type="button" class="cl-territory${sel ? " on" : ""}" data-ter="${t.id}">
              <div class="cl-row-between">
                <strong>${t.icon} ${esc(t.name)}</strong>
                ${t.shield > 0 ? `<span class="cl-badge">🛡️ ${t.shield}</span>` : `<span class="muted">${ctrl ? "Controlled ✓" : "Contested"}</span>`}
              </div>
              <div class="cl-tug-bar"><i style="width:${pct}%"></i></div>
              <div class="cl-row-between" style="font-size:12px">
                <span>${esc(club.emblem)} ${t.myPts} pts</span>
                <span>${t.rivalPts} pts ${esc(rival.emblem)}</span>
              </div>
              ${meta?.aura ? `<small class="${ctrl ? "cl-perk" : "muted"}">${ctrl ? "✨ Aura Active: " : "Aura: "}${esc(meta.aura)}</small>` : ""}
            </button>
          `;
        }).join("")}
      </div>

      ${!war.finished ? `
        <div class="cl-moves-grid">
          ${WAR_MOVES.map((m) => `
            <button type="button" class="cl-move-btn" data-move="${m.id}" ${war.energy < m.cost ? "disabled" : ""}>
              <div class="cl-row-between">
                <strong>${m.icon} ${esc(m.name)}</strong>
                <span class="cl-badge">⚡ ${m.cost}</span>
              </div>
              <small>${esc(m.desc)}</small>
            </button>
          `).join("")}
        </div>

        <div class="cl-actions" style="margin-top:12px">
          <button type="button" class="btn btn-accent" id="cl-surge" ${surgesLeft <= 0 ? "disabled" : ""}>📚 Reading Surge (${surgesLeft}/${maxSurges} left · +${readSum.readingScore} PWR)</button>
          <button type="button" class="btn" id="cl-buff" ${war.bannerBuff ? "disabled" : ""}>${war.bannerBuff ? "🚩 War Banner Active" : "🚩 War Banner (35 🪙)"}</button>
          <button type="button" class="btn" id="cl-smoke" ${war.usedSmoke ? "disabled" : ""}>${war.smokeActive ? "💨 Smoke Armed" : war.usedSmoke ? "💨 Smoke Used" : "💨 Smoke Bomb (25 🪙)"}</button>
          <button type="button" class="btn" id="cl-flare" ${war.usedFlare ? "disabled" : ""}>${war.usedFlare ? "🔥 Flare Used" : "🔥 Lantern Flare (30 🪙)"}</button>
          <button type="button" class="btn" id="cl-forfeit" style="margin-left:auto">Forfeit War</button>
        </div>
      ` : ""}

      <div class="cl-war-log">
        <h4>War Combat Log</h4>
        ${war.log.slice(0, 10).map((line) => `<div class="cl-log-line">${esc(line)}</div>`).join("")}
      </div>
    </section>
  `;

  $$("[data-ter]", body).forEach((b) => {
    b.onclick = async () => {
      st.activeWar.selectedTerritory = b.dataset.ter;
      await import("../clubs-data.js").then((m) => m.saveClubsState(st));
      draw();
    };
  });
  $$("[data-move]", body).forEach((b) => {
    b.onclick = async () => {
      const res = await executeWarAction(b.dataset.move, war.selectedTerritory);
      if (!res.ok) toast(res.error);
      draw();
    };
  });
  $("#cl-surge", body)?.addEventListener("click", async () => {
    const res = await triggerReadingSurge();
    if (!res.ok) toast(res.error);
    draw();
  });
  $("#cl-buff", body)?.addEventListener("click", async () => {
    const res = await activateWarBannerBuff();
    if (!res.ok) toast(res.error);
    draw();
  });
  $("#cl-smoke", body)?.addEventListener("click", async () => {
    const res = await useWarSmokeBomb();
    if (!res.ok) toast(res.error);
    draw();
  });
  $("#cl-flare", body)?.addEventListener("click", async () => {
    const res = await useWarLanternFlare();
    if (!res.ok) toast(res.error);
    draw();
  });
  $("#cl-copy-war", body)?.addEventListener("click", async () => {
    const mvp = getWarMvp(war, club);
    const txt = `${war.winner === "me" ? "🏆" : "⚔️"} ${club.emblem} [${club.tag}] ${club.name} (${war.myScore}) vs ${rival.emblem} [${rival.tag}] ${rival.name} (${war.rivalScore}) in ${war.tierName}!${mvp ? ` MVP: ${mvp.name}` : ""}`;
    await copyText(txt, "War summary copied!");
  });
  $("#cl-forfeit", body)?.addEventListener("click", async () => {
    await forfeitWar();
    draw();
  });
  $("#cl-claim-war", body)?.addEventListener("click", async () => {
    await claimWarRewards();
    draw();
  });
}

function renderBrowse(body, st, club, opts, draw, goOverview) {
  body.innerHTML = `
    <section class="cl-card">
      <div class="cl-row-between">
        <div>
          <h2>Clubs Directory</h2>
          <p class="muted">Join any existing club or found your own custom club.</p>
        </div>
        <div class="cl-actions">
          ${club ? `<button type="button" class="btn" id="cl-leave">Leave Current Club</button>` : ""}
          <button type="button" class="btn btn-accent" id="cl-toggle-create">${opts.createOpen ? "Close Builder" : "+ Found Custom Club"}</button>
        </div>
      </div>

      <form class="cl-chat-form" id="cl-paste-link">
        <input class="field" id="cl-paste-i" placeholder="Paste a club invite link (#clubs/join/...) or progress link (#clubs/sync/...)" aria-label="Paste club invite or progress link">
        <button type="submit" class="btn btn-accent">Open Link</button>
      </form>

      ${opts.createOpen ? `
        <form class="cl-create-form" id="cl-create-f">
          <div class="cl-form-grid">
            <label>Club Name<input class="field" id="cf-name" maxlength="32" required placeholder="e.g. Midnight Fox Society"></label>
            <label>Tag (2–4 chars)<input class="field" id="cf-tag" maxlength="4" required placeholder="MFS"></label>
            <label>Specialty
              <select class="field" id="cf-spec">
                ${SPECIALTIES.map(([k, lbl]) => `<option value="${k}">${esc(lbl)}</option>`).join("")}
              </select>
            </label>
            <label>Motto<input class="field" id="cf-motto" maxlength="80" placeholder="Read until dawn."></label>
          </div>
          <div class="cl-picker-row">
            <span>Emblem:</span>
            ${EMBLEMS.map((e) => `<button type="button" class="cl-pick${opts.createEmblem === e ? " on" : ""}" data-em="${e}">${e}</button>`).join("")}
          </div>
          <div class="cl-picker-row">
            <span>Banner:</span>
            ${COLORS.map((c) => `<button type="button" class="cl-swatch${opts.createColor === c ? " on" : ""}" data-col="${c}" style="background:${c}" aria-label="${c}"></button>`).join("")}
          </div>
          <button type="submit" class="btn btn-accent">Create &amp; Join Club</button>
        </form>
      ` : ""}

      <div class="cl-grid" style="margin-top:16px">
        ${st.clubs.map((c) => {
          const isMine = c.id === club?.id;
          return `
            <article class="cl-club-card${isMine ? " mine" : ""}" style="--cl-col:${esc(c.color)}">
              <div class="cl-club-head">
                <span class="cl-emblem">${esc(c.emblem)}</span>
                <div>
                  <strong>[${esc(c.tag)}] ${esc(c.name)}</strong>
                  <small>Lv.${c.level || 1} · ⚡ ${fmt(getClubPower(c))} PWR · 🏆 ${fmt(c.rating)}</small>
                </div>
              </div>
              <p class="cl-motto">${esc(c.motto)}</p>
              <div class="cl-perk">${esc(c.specialtyLabel)}</div>
              <div class="cl-row-between" style="margin-top:8px">
                <small class="muted">${c.members.length} members · ${c.wins || 0}W–${c.losses || 0}L</small>
                <button type="button" class="btn btn-sm${isMine ? "" : " btn-accent"}" data-join="${esc(c.id)}" ${isMine ? "disabled" : ""}>
                  ${isMine ? "Current Club ✓" : "Join"}
                </button>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    </section>
  `;

  $("#cl-toggle-create", body).onclick = () => opts.setCreateOpen(!opts.createOpen);
  $("#cl-paste-link", body)?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const raw = $("#cl-paste-i", body).value.trim();
    if (!raw) return;
    const rec = decodeProgressReceipt(raw);
    if (rec) {
      const res = await importProgressReceipt(rec);
      if (!res.ok) return toast(res.error);
      goOverview();
      return;
    }
    const chal = decodeClubChallenge(raw);
    if (chal) {
      const res = await acceptClubChallenge(chal);
      if (!res.ok) return toast(res.error);
      tab = "war";
      draw();
      return;
    }
    const inv = decodeClubInvite(raw);
    if (inv) {
      const res = await joinClubFromInvite(inv);
      if (!res.ok) return toast(res.error);
      goOverview();
      return;
    }
    toast("Couldn't recognize that club invite or progress link.");
  });
  $("#cl-leave", body)?.addEventListener("click", async () => {
    const res = await leaveClub();
    if (!res.ok) toast(res.error);
    draw();
  });
  $$("[data-em]", body).forEach((b) => { b.onclick = () => opts.setEmblem(b.dataset.em); });
  $$("[data-col]", body).forEach((b) => { b.onclick = () => opts.setColor(b.dataset.col); });
  $$("[data-join]", body).forEach((b) => {
    b.onclick = async () => {
      const res = await joinClub(b.dataset.join);
      if (!res.ok) return toast(res.error);
      goOverview();
    };
  });
  $("#cl-create-f", body)?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const res = await createCustomClub({
      name: $("#cf-name", body).value,
      tag: $("#cf-tag", body).value,
      specialty: $("#cf-spec", body).value,
      motto: $("#cf-motto", body).value,
      emblem: opts.createEmblem,
      color: opts.createColor,
    });
    if (!res.ok) return toast(res.error);
    opts.setCreateOpen(false);
    goOverview();
  });
}

function renderLeague(body, st, club, draw, goWar) {
  const ranked = st.clubs.slice().sort((a, b) => (b.rating || 0) - (a.rating || 0));
  const cup = st.seasonCup;
  body.innerHTML = `
    <section class="cl-card">
      <div class="cl-row-between">
        <div>
          <h2>🏆 Season Cup Knockout</h2>
          <p class="muted">Win 3 consecutive matches (Quarterfinal → Semifinal → Grand Final) for <b>+250 Koban</b>, <b>+1 Gold Koban ✨</b> &amp; a Cup Trophy!</p>
        </div>
        ${club && (!cup || cup.finished) ? `<button type="button" class="btn btn-accent" id="cl-cup-start">${cup?.finished ? "New Season Cup" : "Enter Season Cup"}</button>` : ""}
      </div>
      ${cup ? `
        <div class="cl-grid" style="margin-top:8px">
          ${cup.rivals.map((r, i) => {
            const done = i < cup.stage || (cup.finished && cup.wonCup);
            const cur = i === cup.stage && !cup.finished;
            return `
              <article class="cl-mini-card${cur ? " cl-mission-ready" : ""}">
                <div class="cl-row-between">
                  <strong>${esc(cup.stages[i])}</strong>
                  <span class="cl-badge">${done ? "Won ✓" : cur ? "Next" : "Locked"}</span>
                </div>
                <div>${esc(r.emblem)} <strong>[${esc(r.tag)}] ${esc(r.name)}</strong></div>
                <small class="muted">Opponent Power: ⚡ ${fmt(r.power)}</small>
              </article>
            `;
          }).join("")}
        </div>
        ${!cup.finished ? `<div class="cl-actions" style="margin-top:10px"><button type="button" class="btn btn-accent" id="cl-cup-fight">⚔️ Fight ${esc(cup.stages[cup.stage])}</button></div>` : ""}
        <div class="cl-war-log" style="margin-top:10px">
          ${cup.log.slice(0, 5).map((l) => `<div class="cl-log-line">${esc(l)}</div>`).join("")}
        </div>
      ` : ""}
    </section>

    <div class="cl-two">
      <section class="cl-card">
        <h2>🏆 Club League Standings</h2>
        <div class="cl-table-wrap">
          <table class="cl-table">
            <thead><tr><th>#</th><th>Club</th><th>Lv</th><th>Power</th><th>W–L</th><th>Rating</th></tr></thead>
            <tbody>
              ${ranked.map((c, i) => `
                <tr class="${c.id === club?.id ? "mine" : ""}">
                  <td>${i + 1}</td>
                  <td>${esc(c.emblem)} <strong>[${esc(c.tag)}]</strong> ${esc(c.name)}</td>
                  <td>${c.level || 1}</td>
                  <td>⚡ ${fmt(getClubPower(c))}</td>
                  <td>${c.wins || 0}–${c.losses || 0}</td>
                  <td><strong>${fmt(c.rating)}</strong></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <section class="cl-card">
        <h2>🎖️ Trophy Case &amp; War History</h2>
        ${st.trophies.length ? `
          <div class="cl-trophies">
            ${st.trophies.slice(0, 8).map((t) => `
              <div class="cl-trophy" title="${esc(t.vs)} (${esc(t.score)})">
                <span>${esc(t.emblem)}</span>
                <small>${esc(t.name)}</small>
              </div>
            `).join("")}
          </div>
        ` : `<p class="muted">Win a Club War to earn your first War Trophy!</p>`}

        <h3 style="margin-top:16px">Recent Wars</h3>
        ${st.warHistory.length ? `
          <div class="cl-feed">
            ${st.warHistory.slice(0, 10).map((w) => {
              const riv = st.clubs.find((c) => c.name === w.rivalClub && c.id !== club?.id);
              return `
              <div class="cl-feed-item cl-row-between">
                <div>
                  <strong>${w.won ? "🏆 WIN" : "💀 LOSS"} · ${esc(w.tierName)}</strong>
                  <div>${esc(w.myEmblem)} ${esc(w.myClub)} (${w.myScore}) vs ${esc(w.rivalEmblem)} ${esc(w.rivalClub)} (${w.rivalScore}) · +${w.koban} 🪙${w.mvp ? ` · 🌟 ${esc(w.mvp)}` : ""}</div>
                </div>
                ${riv && club && !st.activeWar ? `<button type="button" class="btn btn-sm" data-rematch="${esc(riv.id)}">Rematch ⚔️</button>` : ""}
              </div>
            `; }).join("")}
          </div>
        ` : `<p class="muted">No Club Wars fought yet.</p>`}
      </section>
    </div>

    <section class="cl-card">
      <h2>🏅 Club Achievements</h2>
      <div class="cl-grid">
        ${CLUB_ACHIEVEMENTS.map((a) => {
          const done = a.check(st, club);
          const claimed = (st.achievementsClaimed || []).includes(a.id);
          const ready = done && !claimed;
          return `
            <article class="cl-mini-card${ready ? " cl-mission-ready" : ""}">
              <div class="cl-row-between">
                <strong>${a.icon} ${esc(a.name)}</strong>
                <span class="cl-badge">+${a.koban} 🪙</span>
              </div>
              <p class="muted">${esc(a.desc)}</p>
              <button type="button" class="btn btn-sm${ready ? " btn-accent" : ""}" data-ach="${a.id}" ${ready ? "" : "disabled"}>
                ${claimed ? "Claimed ✓" : ready ? "Claim Reward" : "Locked"}
              </button>
            </article>
          `;
        }).join("")}
      </div>
    </section>
  `;

  $$("[data-ach]", body).forEach((b) => {
    b.onclick = async () => {
      const res = await claimClubAchievement(b.dataset.ach);
      if (!res.ok) toast(res.error);
      draw();
    };
  });
  $$("[data-rematch]", body).forEach((b) => {
    b.onclick = async () => {
      const res = await startClubWar({ tierId: "ranked", rivalId: b.dataset.rematch });
      if (!res.ok) return toast(res.error);
      goWar?.();
    };
  });

  $("#cl-cup-start", body)?.addEventListener("click", async () => {
    const res = await startSeasonCup();
    if (!res.ok) toast(res.error);
    draw();
  });
  $("#cl-cup-fight", body)?.addEventListener("click", async () => {
    const res = await fightSeasonCupMatch();
    if (!res.ok) toast(res.error);
    draw();
  });
}
