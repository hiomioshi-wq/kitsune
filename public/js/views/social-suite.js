var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// clubs.js
var clubs_exports = {};
__export(clubs_exports, {
  render: () => render
});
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
  CLUB_PASS_TIERS,
  CLUB_EXPEDITIONS,
  CLUB_ROLES,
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
  getPassProgress,
  claimPassTier,
  claimAllPassTiers,
  startClubExpedition,
  completeClubExpedition,
  createClubPoll,
  voteClubPoll,
  setClubBookOfWeek,
  advanceBookOfWeek,
  promoteClubMember,
  exportClubBackup,
  importClubBackup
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
var EMBLEMS = ["\u{1F98A}", "\u{1F3EE}", "\u2693", "\u{1F989}", "\u2694\uFE0F", "\u{1F4DA}", "\u{1F338}", "\u{1F525}", "\u{1F319}", "\u{1F451}"];
var COLORS = ["#ff7a59", "#f4c44e", "#4fe0b5", "#a970ff", "#638cff", "#f26b8a"];
var SPECIALTIES = [
  ["surge", "Reading Surge (+20%)"],
  ["attack", "Raid Attack (+20%)"],
  ["ambush", "Ink Ambush (+20%)"],
  ["defense", "Territory Shield (+20%)"],
  ["rewards", "War Rewards (+20%)"]
];
var fmt = (n) => Number(n || 0).toLocaleString();
async function render(view, _n, params = []) {
  let tab2 = ["overview", "hq", "war", "browse", "league"].includes(params[0]) ? params[0] : "overview";
  setCrumbs([["Clubs & Club Wars", "clubs"], ...tab2 !== "overview" ? [[tab2[0].toUpperCase() + tab2.slice(1), `clubs/${tab2}`]] : []]);
  let pendingInvite = params[0] === "join" && params[1] ? decodeClubInvite(params[1]) : null;
  let pendingReceipt = params[0] === "sync" && params[1] ? decodeProgressReceipt(params[1]) : null;
  let pendingChallenge = params[0] === "challenge" && params[1] ? decodeClubInvite(params[1]) : null;
  let lastReceiptUrl = "";
  let inviteOpen = false;
  let editOpen = false;
  let warTierId = "ranked";
  let warRivalId = "";
  let createOpen = false;
  let createEmblem = EMBLEMS[0];
  let createColor = COLORS[0];
  const draw = async () => {
    const [st, cur, readSum] = await Promise.all([
      loadClubsState(),
      loadCurrency(),
      getReadingStatsSummary()
    ]);
    const club = getClub(st);
    if (!club && tab2 === "overview" && !st.activeWar) {
    }
    setCrumbs([["Clubs & Club Wars", "clubs"], ...tab2 !== "overview" ? [[tab2[0].toUpperCase() + tab2.slice(1), `clubs/${tab2}`]] : []]);
    const rivals = st.clubs.filter((c) => c.id !== club?.id);
    if (!warRivalId || !rivals.some((c) => c.id === warRivalId)) {
      warRivalId = rivals[0]?.id || "";
    }
    const readyMissions = club ? CLUB_MISSIONS.filter((m) => (st.missions?.progress?.[m.id] || 0) >= m.target && !st.missions?.claimed?.[m.id]).length : 0;
    const readyAchs = CLUB_ACHIEVEMENTS.filter((a) => a.check(st, club) && !(st.achievementsClaimed || []).includes(a.id)).length;
    const passInfo = getPassProgress(st);
    const readyExp = (st.expeditions?.active || []).filter((e) => Date.now() >= e.endsAt).length;
    const readyHq = passInfo.ready.length + readyExp;
    const tabsHtml = [
      ["overview", "My Club", club ? club.emblem : "\u{1F3E0}", readyMissions ? `<span class="cl-tab-count">${readyMissions}</span>` : ""],
      ["hq", "HQ & Pass", "\u{1F39F}\uFE0F", readyHq ? `<span class="cl-tab-count">${readyHq}</span>` : ""],
      ["war", st.activeWar ? "Club War" : "Club Wars", "\u2694\uFE0F", st.activeWar ? `<span class="cl-live-dot" aria-label="Live"></span>` : ""],
      ["browse", "Directory", "\u{1F4DA}", ""],
      ["league", "League & Cup", "\u{1F3C6}", readyAchs ? `<span class="cl-tab-count">${readyAchs}</span>` : ""]
    ].map(
      ([id, label, em, extra]) => `<button type="button" class="cl-tab${tab2 === id ? " on" : ""}" data-tab="${id}"><span>${em}</span> ${esc(label)}${extra}</button>`
    ).join("");
    view.innerHTML = `
      <div class="cl-page">
        <header class="cl-hero" style="--cl-col:${esc(club?.color || "#ff7a59")}">
          <div class="cl-hero-head">
            <div class="cl-hero-emblem">${club ? esc(club.emblem) : "\u{1F98A}"}</div>
            <div class="cl-hero-main">
              <span class="cl-kicker">${icon("fire")} Kitsune Clubs &amp; Club Wars</span>
              <h1>${club ? `[${esc(club.tag)}] ${esc(club.name)}` : "Clubs & Club Wars"}</h1>
              <p class="cl-sub">${club ? esc(club.motto) : "Join a reading club or found your own, upgrade your hall, and battle rival clubs for Koban &amp; League Glory."}</p>
            </div>
          </div>
          <div class="cl-hero-stats">
            <div class="cl-stat-pill"><span>Koban</span><strong>\u{1FA99} ${fmt(cur.balance)}</strong></div>
            ${club ? `
              <div class="cl-stat-pill"><span>League</span><strong>${getLeagueTier(club.rating).icon} ${esc(getLeagueTier(club.rating).name)}</strong></div>
              <div class="cl-stat-pill"><span>Streak</span><strong>\u{1F525} ${st.streak || 0}d</strong></div>
              <div class="cl-stat-pill"><span>Club Power</span><strong>\u26A1 ${fmt(getClubPower(club))}</strong></div>
              <div class="cl-stat-pill"><span>Rating</span><strong>\u{1F3C6} ${fmt(club.rating)}</strong></div>
            ` : ""}
            <button type="button" class="btn btn-accent" id="cl-go-war">${st.activeWar ? "Resume War \u2694\uFE0F" : "Club Wars \u2694\uFE0F"}</button>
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
                  <small class="muted">Invited by ${esc(pendingInvite.inviter || "a Kitsune reader")} \xB7 Lv.${pendingInvite.level || 1} \xB7 \u{1F3C6} ${fmt(pendingInvite.rating || 1e3)} \xB7 ${esc(pendingInvite.specialtyLabel || "")}</small>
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
                <small class="muted">Club: ${esc(pendingReceipt.clubName || pendingReceipt.clubId)}${pendingReceipt.note ? ` \xB7 ${esc(pendingReceipt.note)}` : ""}</small>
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
                  <span class="cl-kicker">\u2694\uFE0F Club War Challenge</span>
                  <h2 style="margin:2px 0">[${esc(pendingChallenge.tag)}] ${esc(pendingChallenge.name)} challenges you!</h2>
                  <small class="muted">Power: \u26A1 ${fmt(getClubPower(pendingChallenge))} \xB7 Rating: \u{1F3C6} ${fmt(pendingChallenge.rating || 1e3)}</small>
                </div>
              </div>
              <div class="cl-actions">
                <button type="button" class="btn btn-accent" id="cl-chal-accept">Accept Challenge \u2694\uFE0F</button>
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
      tab2 = "overview";
      try {
        history.replaceState(null, "", "#clubs");
      } catch {
      }
      draw();
    });
    $("#cl-inv-dismiss", view)?.addEventListener("click", () => {
      pendingInvite = null;
      try {
        history.replaceState(null, "", "#clubs");
      } catch {
      }
      draw();
    });
    $("#cl-rec-apply", view)?.addEventListener("click", async () => {
      const res = await importProgressReceipt(pendingReceipt);
      if (!res.ok) return toast(res.error);
      pendingReceipt = null;
      tab2 = "overview";
      try {
        history.replaceState(null, "", "#clubs");
      } catch {
      }
      draw();
    });
    $("#cl-rec-dismiss", view)?.addEventListener("click", () => {
      pendingReceipt = null;
      try {
        history.replaceState(null, "", "#clubs");
      } catch {
      }
      draw();
    });
    $("#cl-chal-accept", view)?.addEventListener("click", async () => {
      const res = await acceptClubChallenge(pendingChallenge);
      if (!res.ok) return toast(res.error);
      pendingChallenge = null;
      tab2 = "war";
      try {
        history.replaceState(null, "", "#clubs/war");
      } catch {
      }
      draw();
    });
    $("#cl-chal-dismiss", view)?.addEventListener("click", () => {
      pendingChallenge = null;
      try {
        history.replaceState(null, "", "#clubs");
      } catch {
      }
      draw();
    });
    $$(".cl-tab", view).forEach((b) => {
      b.onclick = () => {
        tab2 = b.dataset.tab;
        draw();
      };
    });
    $("#cl-go-war", view).onclick = () => {
      tab2 = "war";
      draw();
    };
    const body = $("#cl-body", view);
    if (tab2 === "overview") renderOverview(body, st, club, cur, readSum, {
      inviteOpen,
      setInviteOpen: (v) => {
        inviteOpen = v;
        draw();
      },
      editOpen,
      setEditOpen: (v) => {
        editOpen = v;
        draw();
      },
      lastReceiptUrl,
      setLastReceiptUrl: (v) => {
        lastReceiptUrl = v;
        draw();
      }
    }, draw, () => {
      tab2 = "browse";
      createOpen = true;
      draw();
    }, () => {
      tab2 = "war";
      draw();
    });
    else if (tab2 === "hq") renderHq(body, st, club, passInfo, draw, () => {
      tab2 = "browse";
      draw();
    });
    else if (tab2 === "war") renderWar(body, st, club, readSum, { warTierId, warRivalId, setTier: (v) => {
      warTierId = v;
      draw();
    }, setRival: (v) => {
      warRivalId = v;
      draw();
    } }, draw, () => {
      tab2 = "browse";
      draw();
    });
    else if (tab2 === "browse") renderBrowse(body, st, club, { createOpen, setCreateOpen: (v) => {
      createOpen = v;
      draw();
    }, createEmblem, setEmblem: (v) => {
      createEmblem = v;
      draw();
    }, createColor, setColor: (v) => {
      createColor = v;
      draw();
    } }, draw, () => {
      tab2 = "overview";
      draw();
    });
    else renderLeague(body, st, club, draw, () => {
      tab2 = "war";
      draw();
    });
  };
  await draw();
  return onClubsSync(() => {
    if (view.isConnected) draw();
  });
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
                  <small>Lv.${c.level} \xB7 \u26A1 ${fmt(getClubPower(c))} PWR \xB7 \u{1F3C6} ${fmt(c.rating)}</small>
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
  const needXp2 = xpNeededForLevel(club.level || 1);
  const xpPct = Math.min(100, Math.round((club.xp || 0) / needXp2 * 100));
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
            <p class="muted" style="margin:4px 0 8px">${esc(club.specialtyLabel)} \xB7 Record ${club.wins || 0}W\u2013${club.losses || 0}L</p>
            <div class="cl-xp-bar" title="${club.xp || 0} / ${needXp2} Club XP"><i style="width:${xpPct}%"></i></div>
            <small class="muted">${club.xp || 0} / ${needXp2} Club XP \xB7 Treasury: \u{1FA99} ${fmt(club.treasury || 0)}</small>
          </div>
        </div>

        <div class="cl-actions" style="margin-top:6px">
          <button type="button" class="btn btn-accent" id="cl-checkin" ${checkedIn ? "disabled" : ""}>${checkedIn ? "Checked In Today \u2713" : "Daily Check-In (+20 \u{1FA99})"}</button>
          <button type="button" class="btn" id="cl-dividend">Weekly Dividend \u{1FA99}</button>
          <button type="button" class="btn" id="cl-war-btn">${st.activeWar ? "Resume War \u2694\uFE0F" : "Club War \u2694\uFE0F"}</button>
          <button type="button" class="btn" id="cl-invite-btn">${icon("link")} Invite</button>
          <button type="button" class="btn" id="cl-edit-toggle">${icon("edit")} Edit Banner</button>
        </div>

        <div class="cl-donate-bar">
          <span class="muted">Donate to Club Treasury:</span>
          <button type="button" class="btn btn-sm" data-donate="10">+10 \u{1FA99}</button>
          <button type="button" class="btn btn-sm" data-donate="25">+25 \u{1FA99}</button>
          <button type="button" class="btn btn-sm" data-donate="50">+50 \u{1FA99}</button>
        </div>

        ${uiOpts.editOpen ? `
          <form class="cl-chat-form" id="cl-edit-club">
            <select class="field" id="cl-ed-em" style="max-width:74px" aria-label="Club emblem">
              ${EMBLEMS.map((e) => `<option value="${e}" ${club.emblem === e ? "selected" : ""}>${e}</option>`).join("")}
            </select>
            <input class="field" id="cl-ed-motto" maxlength="80" value="${esc(club.motto)}" placeholder="Club motto..." aria-label="Club motto">
            <button type="submit" class="btn btn-accent">Save Banner</button>
          </form>
        ` : ""}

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
            <strong>\u{1F4DA} Library War Link</strong>
            <p class="muted">${readSum.booksInLibrary} books \xB7 ${readSum.activeCount} reading \xB7 ${readSum.completedCount} finished \u2192 <b>+${readSum.readingScore}</b> Reading Surge Score</p>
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
          <h3>\u{1F4C8} Club Progress &amp; Milestones</h3>
          <p class="muted" style="margin:2px 0 0">Every contribution advances the club goal. Clearing a milestone awards <b>+50 Koban</b>, <b>+40 Treasury</b> &amp; <b>+60 Club XP</b>.</p>
        </div>
        <span class="cl-badge">\u{1F3C6} ${club.progress?.milestonesCleared || 0} Milestones Cleared</span>
      </div>
      <div>
        <div class="cl-xp-bar" style="height:12px"><i style="width:${Math.min(100, Math.round((club.progress?.current || 0) / Math.max(1, club.progress?.target || 100) * 100))}%"></i></div>
        <div class="cl-row-between" style="font-size:13px;margin-top:4px">
          <span><strong>${fmt(club.progress?.current || 0)}</strong> / ${fmt(club.progress?.target || 100)} Progress Pts</span>
          <span class="muted">Total Club Contributed: ${fmt(club.progress?.totalContributed || 0)} pts</span>
        </div>
      </div>
      <div class="cl-actions">
        <button type="button" class="btn btn-accent" id="cl-sync-lib">\u{1F4DA} Sync Library Reading</button>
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
          <span class="cl-badge">${idx === 0 && (m.contrib || 0) > 0 ? "\u{1F451} " : ""}${esc(m.emblem)} ${esc(m.name)}: ${fmt(m.contrib || 0)} pts</span>
        `).join("")}
      </div>
    </section>

    <section class="cl-card">
      <div class="cl-row-between">
        <h3>Club Facilities</h3>
        <span class="muted">Upgrade using Club Treasury (\u{1FA99} ${fmt(club.treasury || 0)})</span>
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
                ${max ? "Maxed \u2713" : `Upgrade (${cost} \u{1FA99})`}
              </button>
            </article>
          `;
  }).join("")}
      </div>
    </section>

    <section class="cl-card">
      <div class="cl-row-between">
        <h3>\u{1F3FA} Club Armory &amp; Relics</h3>
        <span class="muted">Permanent club-wide perks \xB7 Treasury: \u{1FA99} ${fmt(club.treasury || 0)}</span>
      </div>
      <div class="cl-grid-4">
        ${CLUB_RELICS.map((r) => {
    const owned = (club.relics || []).includes(r.id);
    return `
            <article class="cl-mini-card${owned ? " cl-mission-ready" : ""}">
              <div class="cl-row-between">
                <strong>${r.icon} ${esc(r.name)}</strong>
                <span class="cl-badge">${owned ? "Unlocked \u2713" : `${r.cost} \u{1FA99}`}</span>
              </div>
              <p class="muted">${esc(r.desc)}</p>
              <button type="button" class="btn btn-sm${owned ? "" : " btn-accent"}" data-relic="${r.id}" ${owned ? "disabled" : ""}>
                ${owned ? "Active \u2713" : `Unlock (${r.cost} \u{1FA99})`}
              </button>
            </article>
          `;
  }).join("")}
      </div>
    </section>

    <section class="cl-card">
      <div class="cl-row-between">
        <h3>\u{1F3AF} Daily Club Missions</h3>
        <span class="muted">Complete missions to earn Koban, Treasury &amp; Club XP</span>
      </div>
      <div class="cl-grid">
        ${CLUB_MISSIONS.map((m) => {
    const prog = Math.min(m.target, st.missions?.progress?.[m.id] || 0);
    const claimed = !!st.missions?.claimed?.[m.id];
    const ready = prog >= m.target && !claimed;
    const pct = Math.round(prog / m.target * 100);
    return `
            <article class="cl-mini-card${ready ? " cl-mission-ready" : ""}">
              <div class="cl-row-between">
                <strong>${m.icon} ${esc(m.name)}</strong>
                <span class="cl-badge">${prog}/${m.target}</span>
              </div>
              <p class="muted">${esc(m.desc)}</p>
              <div class="cl-xp-bar"><i style="width:${pct}%"></i></div>
              <div class="cl-row-between" style="margin-top:4px">
                <small class="muted">+${m.koban} \u{1FA99} \xB7 +${m.xp} XP</small>
                <button type="button" class="btn btn-sm${ready ? " btn-accent" : ""}" data-mission="${m.id}" ${ready ? "" : "disabled"}>
                  ${claimed ? "Claimed \u2713" : ready ? "Claim" : "In Progress"}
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
          <span class="muted">\u26A1 ${fmt(getClubPower(club))} PWR</span>
        </div>
        <div class="cl-roster">
          ${club.members.map((m) => {
    const on = m.active !== false;
    return `
              <div class="cl-member">
                <span class="cl-member-em">${esc(m.emblem)}</span>
                <div style="flex:1;min-width:0">
                  <strong>${esc(m.name)}</strong>
                  <small class="muted">\u26A1 ${m.power} PWR \xB7 \u{1F4C8} ${fmt(m.contrib || 0)} pts</small>
                </div>
                <select class="field cl-role-sel" data-role="${esc(m.id)}" aria-label="Role for ${esc(m.name)}">
                  ${CLUB_ROLES.map((rl) => `<option value="${rl}" ${m.role === rl ? "selected" : ""}>${rl}</option>`).join("")}
                </select>
                <button type="button" class="btn btn-sm" data-train="${esc(m.id)}" title="Train +2 PWR (30 Club Treasury)">+2 \u26A1</button>
                <button type="button" class="btn btn-sm${on ? " btn-accent" : ""}" data-squad="${esc(m.id)}">
                  ${on ? "Active \u2713" : "Bench"}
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
                  <small class="muted">${esc(r.role)} \xB7 \u26A1 ${r.power} PWR</small>
                </div>
                <button type="button" class="btn btn-sm${owned ? "" : " btn-accent"}" data-recruit="${r.id}" ${owned ? "disabled" : ""}>
                  ${owned ? "Joined" : `${r.cost} \u{1FA99}`}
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
  $("#cl-edit-toggle", body).onclick = () => uiOpts.setEditOpen(!uiOpts.editOpen);
  $("#cl-edit-club", body)?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const res = await updateClubProfile({
      emblem: $("#cl-ed-em", body).value,
      motto: $("#cl-ed-motto", body).value
    });
    if (!res.ok) return toast(res.error);
    uiOpts.setEditOpen(false);
  });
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
            <strong>\u{1F7E2} Live Clubmate Connected</strong>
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
      note: "Library Reading Sync"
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
        note: b.dataset.src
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
      note: note || "Reading Progress"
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
  $$("[data-role]", body).forEach((sel) => {
    sel.onchange = async () => {
      const res = await promoteClubMember(sel.dataset.role, sel.value);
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
              <small>Win: <b>+${t.kobanWin} \u{1FA99}</b>${t.goldWin ? ` + <b>${t.goldWin} Gold Koban \u2728</b>` : ""} \xB7 +${t.xpWin} Club XP</small>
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
                <span class="cl-badge">\u26A1 ${fmt(getClubPower(r))}</span>
              </div>
              <p class="muted">${esc(r.specialtyLabel)}</p>
              <small>Rating ${fmt(r.rating)} \xB7 ${r.wins || 0}W\u2013${r.losses || 0}L${h2h.length ? ` \xB7 H2H ${h2hW}W\u2013${h2hL}L` : ""}</small>
            </button>
          `;
    }).join("")}
        </div>

        <div class="cl-actions" style="margin-top:18px">
          <button type="button" class="btn btn-accent" id="cl-start-war">\u2694\uFE0F Declare ${esc(selTier.name)} vs ${esc(selRival?.name || "Rival")}</button>
          <button type="button" class="btn" id="cl-copy-chal">${icon("link")} Copy Challenge Link</button>
        </div>
      </section>

      <section class="cl-card" style="margin-top:14px">
        <div class="cl-row-between">
          <div>
            <h2>\u{1F409} Club Boss Raid</h2>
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
                <small>Reward: <b>+${b.koban} \u{1FA99}</b>${b.gold ? ` + <b>${b.gold} Gold Koban \u2728</b>` : ""} \xB7 +${b.prog} Progress</small>
                <button type="button" class="btn btn-sm btn-accent" data-boss="${b.id}">Summon Boss</button>
              </article>
            `).join("")}
          </div>
        ` : (() => {
      const r = st.bossRaid;
      const hpPct = Math.round(r.hp / Math.max(1, r.maxHp) * 100);
      return `
            <div class="cl-boss-box">
              <div class="cl-row-between">
                <h3>${esc(r.emblem)} ${esc(r.name)}</h3>
                <span class="cl-badge">${r.hp} / ${r.maxHp} HP</span>
              </div>
              <div class="cl-xp-bar" style="height:12px"><i style="width:${hpPct}%;background:#e05263"></i></div>
              <div class="cl-actions">
                ${r.defeated ? `
                  <button type="button" class="btn btn-accent" id="cl-boss-claim">\u{1F3C6} Claim Boss Rewards</button>
                ` : `
                  <button type="button" class="btn btn-accent" id="cl-boss-squad" ${r.strikesLeft <= 0 ? "disabled" : ""}>\u2694\uFE0F Squad Strike (${r.strikesLeft} left)</button>
                  <button type="button" class="btn" id="cl-boss-read">\u{1F4DA} Reading Strike (+1 Strike)</button>
                  <button type="button" class="btn" id="cl-boss-koban">\u{1FA99} Heavy Strike (20 \u{1FA99})</button>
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
    $$("[data-tier]", body).forEach((b) => {
      b.onclick = () => opts.setTier(b.dataset.tier);
    });
    $$("[data-rival]", body).forEach((b) => {
      b.onclick = () => opts.setRival(b.dataset.rival);
    });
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
  const rival = getClub(st, war.rivalClubId) || { name: "Rival Club", tag: "RIV", emblem: "\u2694\uFE0F", color: "#888" };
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
          <div class="cl-round-pips" aria-label="Rounds">
            ${Array.from({ length: war.roundsTotal }, (_, i) => `<i class="cl-pip${i + 1 < war.round || war.finished ? " done" : i + 1 === war.round ? " cur" : ""}"></i>`).join("")}
          </div>
          <div class="cl-energy-pips" title="Energy ${war.energy}/${war.maxEnergy}">
            ${Array.from({ length: war.maxEnergy }, (_, i) => `<i class="cl-epip${i < war.energy ? " on" : ""}"></i>`).join("")}
          </div>
          <small>\u26A1 ${war.energy}/${war.maxEnergy}${war.bannerBuff ? " \xB7 \u{1F6A9} +25% Buff" : ""}${war.smokeActive ? " \xB7 \u{1F4A8} Smoke" : ""}${war.combo > 1 ? ` \xB7 \u{1F525} x${(1 + (war.combo - 1) * 0.12).toFixed(2)}` : ""}</small>
          ${war.modifier ? `<span class="cl-badge" title="${esc(war.modifier.desc)}">${war.modifier.icon} ${esc(war.modifier.name)}</span>` : ""}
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
            <h2>${war.winner === "me" ? "\u{1F3C6} Club War Victory!" : "\u{1F480} Club War Defeat"}</h2>
            <p>Final Score: <b>${fmt(war.myScore)}</b> vs <b>${fmt(war.rivalScore)}</b> (includes +25 bonus per controlled territory).${mvp ? ` \xB7 \u{1F31F} War MVP: <b>${esc(mvp.name)}</b> (${mvp.pts} pts)` : ""}</p>
          </div>
          <div class="cl-actions">
            <button type="button" class="btn" id="cl-copy-war">Copy Summary</button>
            <button type="button" class="btn btn-accent" id="cl-claim-war">Claim War Rewards</button>
          </div>
        </div>
      `;
  })() : ""}

      <div class="cl-row-between">
        <span class="muted">Select a territory to target with your moves (+25 bonus per controlled territory at war end):</span>
        <span class="cl-badge">Controlled: ${war.territories.filter((t) => t.myPts >= t.rivalPts).length}/3</span>
      </div>
      <div class="cl-territories">
        ${war.territories.map((t) => {
    const total = Math.max(1, t.myPts + t.rivalPts);
    const pct = Math.round(t.myPts / total * 100);
    const sel = war.selectedTerritory === t.id;
    const ctrl = t.myPts > t.rivalPts;
    const meta = WAR_TERRITORIES.find((w) => w.id === t.id);
    return `
            <button type="button" class="cl-territory${sel ? " on" : ""}" data-ter="${t.id}">
              <div class="cl-row-between">
                <strong>${t.icon} ${esc(t.name)}</strong>
                ${t.shield > 0 ? `<span class="cl-badge">\u{1F6E1}\uFE0F ${t.shield}</span>` : `<span class="muted">${ctrl ? "Controlled \u2713" : "Contested"}</span>`}
              </div>
              <div class="cl-tug-bar"><i style="width:${pct}%"></i></div>
              <div class="cl-row-between" style="font-size:12px">
                <span>${esc(club.emblem)} ${t.myPts} pts</span>
                <span>${t.rivalPts} pts ${esc(rival.emblem)}</span>
              </div>
              ${meta?.aura ? `<small class="${ctrl ? "cl-perk" : "muted"}">${ctrl ? "\u2728 Aura Active: " : "Aura: "}${esc(meta.aura)}</small>` : ""}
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
                <span class="cl-badge">\u26A1 ${m.cost}</span>
              </div>
              <small>${esc(m.desc)}</small>
            </button>
          `).join("")}
        </div>

        <div class="cl-actions" style="margin-top:12px">
          <button type="button" class="btn btn-accent" id="cl-surge" ${surgesLeft <= 0 ? "disabled" : ""}>\u{1F4DA} Reading Surge (${surgesLeft}/${maxSurges} left \xB7 +${readSum.readingScore} PWR)</button>
          <button type="button" class="btn" id="cl-buff" ${war.bannerBuff ? "disabled" : ""}>${war.bannerBuff ? "\u{1F6A9} War Banner Active" : "\u{1F6A9} War Banner (35 \u{1FA99})"}</button>
          <button type="button" class="btn" id="cl-smoke" ${war.usedSmoke ? "disabled" : ""}>${war.smokeActive ? "\u{1F4A8} Smoke Armed" : war.usedSmoke ? "\u{1F4A8} Smoke Used" : "\u{1F4A8} Smoke Bomb (25 \u{1FA99})"}</button>
          <button type="button" class="btn" id="cl-flare" ${war.usedFlare ? "disabled" : ""}>${war.usedFlare ? "\u{1F525} Flare Used" : "\u{1F525} Lantern Flare (30 \u{1FA99})"}</button>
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
    const txt = `${war.winner === "me" ? "\u{1F3C6}" : "\u2694\uFE0F"} ${club.emblem} [${club.tag}] ${club.name} (${war.myScore}) vs ${rival.emblem} [${rival.tag}] ${rival.name} (${war.rivalScore}) in ${war.tierName}!${mvp ? ` MVP: ${mvp.name}` : ""}`;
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
            <label>Tag (2\u20134 chars)<input class="field" id="cf-tag" maxlength="4" required placeholder="MFS"></label>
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
                  <small>Lv.${c.level || 1} \xB7 \u26A1 ${fmt(getClubPower(c))} PWR \xB7 \u{1F3C6} ${fmt(c.rating)}</small>
                </div>
              </div>
              <p class="cl-motto">${esc(c.motto)}</p>
              <div class="cl-perk">${esc(c.specialtyLabel)}</div>
              <div class="cl-row-between" style="margin-top:8px">
                <small class="muted">${c.members.length} members \xB7 ${c.wins || 0}W\u2013${c.losses || 0}L</small>
                <button type="button" class="btn btn-sm${isMine ? "" : " btn-accent"}" data-join="${esc(c.id)}" ${isMine ? "disabled" : ""}>
                  ${isMine ? "Current Club \u2713" : "Join"}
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
  $$("[data-em]", body).forEach((b) => {
    b.onclick = () => opts.setEmblem(b.dataset.em);
  });
  $$("[data-col]", body).forEach((b) => {
    b.onclick = () => opts.setColor(b.dataset.col);
  });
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
      color: opts.createColor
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
          <h2>\u{1F3C6} Season Cup Knockout</h2>
          <p class="muted">Win 3 consecutive matches (Quarterfinal \u2192 Semifinal \u2192 Grand Final) for <b>+250 Koban</b>, <b>+1 Gold Koban \u2728</b> &amp; a Cup Trophy!</p>
        </div>
        ${club && (!cup || cup.finished) ? `<button type="button" class="btn btn-accent" id="cl-cup-start">${cup?.finished ? "New Season Cup" : "Enter Season Cup"}</button>` : ""}
      </div>
      ${cup ? `
        <div class="cl-grid" style="margin-top:8px">
          ${cup.rivals.map((r, i) => {
    const done = i < cup.stage || cup.finished && cup.wonCup;
    const cur = i === cup.stage && !cup.finished;
    return `
              <article class="cl-mini-card${cur ? " cl-mission-ready" : ""}">
                <div class="cl-row-between">
                  <strong>${esc(cup.stages[i])}</strong>
                  <span class="cl-badge">${done ? "Won \u2713" : cur ? "Next" : "Locked"}</span>
                </div>
                <div>${esc(r.emblem)} <strong>[${esc(r.tag)}] ${esc(r.name)}</strong></div>
                <small class="muted">Opponent Power: \u26A1 ${fmt(r.power)}</small>
              </article>
            `;
  }).join("")}
        </div>
        ${!cup.finished ? `<div class="cl-actions" style="margin-top:10px"><button type="button" class="btn btn-accent" id="cl-cup-fight">\u2694\uFE0F Fight ${esc(cup.stages[cup.stage])}</button></div>` : ""}
        <div class="cl-war-log" style="margin-top:10px">
          ${cup.log.slice(0, 5).map((l) => `<div class="cl-log-line">${esc(l)}</div>`).join("")}
        </div>
      ` : ""}
    </section>

    <div class="cl-two">
      <section class="cl-card">
        <h2>\u{1F3C6} Club League Standings</h2>
        <div class="cl-table-wrap">
          <table class="cl-table">
            <thead><tr><th>#</th><th>Club</th><th>Lv</th><th>Power</th><th>W\u2013L</th><th>Rating</th></tr></thead>
            <tbody>
              ${ranked.map((c, i) => {
    const medal = i === 0 ? "\u{1F947}" : i === 1 ? "\u{1F948}" : i === 2 ? "\u{1F949}" : `${i + 1}`;
    const lt = getLeagueTier(c.rating);
    return `
                <tr class="${c.id === club?.id ? "mine" : ""}">
                  <td>${medal}</td>
                  <td>${esc(c.emblem)} <strong>[${esc(c.tag)}]</strong> ${esc(c.name)} <small class="muted">${lt.icon} ${esc(lt.name)}</small></td>
                  <td>${c.level || 1}</td>
                  <td>\u26A1 ${fmt(getClubPower(c))}</td>
                  <td>${c.wins || 0}\u2013${c.losses || 0}</td>
                  <td><strong>${fmt(c.rating)}</strong></td>
                </tr>
              `;
  }).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <section class="cl-card">
        <h2>\u{1F396}\uFE0F Trophy Case &amp; War History</h2>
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
                  <strong>${w.won ? "\u{1F3C6} WIN" : "\u{1F480} LOSS"} \xB7 ${esc(w.tierName)}</strong>
                  <div>${esc(w.myEmblem)} ${esc(w.myClub)} (${w.myScore}) vs ${esc(w.rivalEmblem)} ${esc(w.rivalClub)} (${w.rivalScore}) \xB7 +${w.koban} \u{1FA99}${w.mvp ? ` \xB7 \u{1F31F} ${esc(w.mvp)}` : ""}</div>
                </div>
                ${riv && club && !st.activeWar ? `<button type="button" class="btn btn-sm" data-rematch="${esc(riv.id)}">Rematch \u2694\uFE0F</button>` : ""}
              </div>
            `;
  }).join("")}
          </div>
        ` : `<p class="muted">No Club Wars fought yet.</p>`}
      </section>
    </div>

    <section class="cl-card">
      <h2>\u{1F3C5} Club Achievements</h2>
      <div class="cl-grid">
        ${CLUB_ACHIEVEMENTS.map((a) => {
    const done = a.check(st, club);
    const claimed = (st.achievementsClaimed || []).includes(a.id);
    const ready = done && !claimed;
    return `
            <article class="cl-mini-card${ready ? " cl-mission-ready" : ""}">
              <div class="cl-row-between">
                <strong>${a.icon} ${esc(a.name)}</strong>
                <span class="cl-badge">+${a.koban} \u{1FA99}</span>
              </div>
              <p class="muted">${esc(a.desc)}</p>
              <button type="button" class="btn btn-sm${ready ? " btn-accent" : ""}" data-ach="${a.id}" ${ready ? "" : "disabled"}>
                ${claimed ? "Claimed \u2713" : ready ? "Claim Reward" : "Locked"}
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
function renderHq(body, st, club, passInfo, draw, goBrowse) {
  if (!club) {
    body.innerHTML = `
      <section class="cl-card">
        <h2>Join a Club to Unlock Club HQ</h2>
        <p class="muted">Season Pass, Club Expeditions, Book of the Week, Polls, and Backups are available once you join or found a club.</p>
        <button type="button" class="btn btn-accent" id="cl-hq-browse">Browse Clubs</button>
      </section>
    `;
    $("#cl-hq-browse", body).onclick = goBrowse;
    return;
  }
  const maxPassXp = CLUB_PASS_TIERS.at(-1).xp;
  const passPct = Math.min(100, Math.round(passInfo.xp / maxPassXp * 100));
  const botw = st.bookOfWeek || { title: "", current: 0, total: 10, finishedCount: 0 };
  const botwPct = botw.title ? Math.min(100, Math.round(botw.current / Math.max(1, botw.total) * 100)) : 0;
  body.innerHTML = `
    <section class="cl-card cl-pass-card">
      <div class="cl-row-between">
        <div>
          <h2>\u{1F39F}\uFE0F Club Season Pass \xB7 Tier ${passInfo.currentTier}/10</h2>
          <p class="muted">Earn Season XP from check-ins, progress, expeditions, Club Wars, and Boss Raids.</p>
        </div>
        <div class="cl-actions">
          <span class="cl-badge">${fmt(passInfo.xp)} / ${fmt(maxPassXp)} XP</span>
          ${passInfo.ready.length ? `<button type="button" class="btn btn-accent" id="cl-pass-all">Claim All (${passInfo.ready.length})</button>` : ""}
        </div>
      </div>
      <div class="cl-xp-bar" style="height:12px"><i style="width:${passPct}%"></i></div>
      <div class="cl-pass-grid">
        ${CLUB_PASS_TIERS.map((t) => {
    const unlocked = passInfo.xp >= t.xp;
    const claimed = passInfo.claimed.includes(t.tier);
    const ready = unlocked && !claimed;
    return `
            <article class="cl-mini-card${ready ? " cl-mission-ready" : ""}${claimed ? " cl-pass-done" : ""}">
              <div class="cl-row-between">
                <strong>Tier ${t.tier}</strong>
                <span class="cl-badge">${t.xp} XP</span>
              </div>
              <small class="muted">${esc(t.label)}</small>
              <small><b>+${t.koban} \u{1FA99}</b> \xB7 +${t.treasury} Treas${t.gold ? ` \xB7 <b>+${t.gold} \u2728</b>` : ""}</small>
              <button type="button" class="btn btn-sm${ready ? " btn-accent" : ""}" data-pass="${t.tier}" ${ready ? "" : "disabled"}>
                ${claimed ? "Claimed \u2713" : ready ? "Claim" : "Locked"}
              </button>
            </article>
          `;
  }).join("")}
      </div>
    </section>

    <div class="cl-two">
      <section class="cl-card">
        <div class="cl-row-between">
          <h3>\u{1F4DA} Book of the Week</h3>
          <span class="cl-badge">Finished: ${botw.finishedCount || 0}</span>
        </div>
        ${botw.title ? `
          <div>
            <strong>"${esc(botw.title)}"</strong>
            <div class="cl-xp-bar" style="margin-top:6px"><i style="width:${botwPct}%"></i></div>
            <small class="muted">${botw.current} / ${botw.total} chapters (${botwPct}%)</small>
          </div>
          <div class="cl-actions">
            <button type="button" class="btn btn-sm btn-accent" data-botw="1">+1 Chapter</button>
            <button type="button" class="btn btn-sm" data-botw="3">+3 Chapters</button>
            <button type="button" class="btn btn-sm" data-botw="${Math.max(1, botw.total - botw.current)}">Finish Book \u2713</button>
          </div>
        ` : `<p class="muted">No Book of the Week set yet. Pick one below to earn bonus Club Progress &amp; Season XP!</p>`}
        <form class="cl-chat-form" id="cl-botw-f">
          <input class="field" id="cl-botw-title" maxlength="64" placeholder="Book title (e.g. Blackwood Vol. 1)" value="${esc(botw.title)}">
          <input class="field" id="cl-botw-ch" type="number" min="1" max="200" value="${botw.total || 10}" style="max-width:78px" aria-label="Total chapters">
          <button type="submit" class="btn btn-sm btn-accent">Set</button>
        </form>
      </section>

      <section class="cl-card">
        <h3>\u{1F5F3}\uFE0F Club Polls</h3>
        <form class="cl-poll-form" id="cl-poll-f">
          <input class="field" id="cl-poll-q" maxlength="100" placeholder="Poll question (e.g. Next weekend read?)">
          <div class="cl-chat-form">
            <input class="field" id="cl-poll-o" placeholder="Options (comma-separated)">
            <button type="submit" class="btn btn-sm btn-accent">Create Poll</button>
          </div>
        </form>
        <div class="cl-feed">
          ${(st.polls || []).length ? st.polls.map((p) => {
    const totalVotes = Math.max(1, p.options.reduce((s, o) => s + (o.votes || 0), 0));
    return `
              <div class="cl-mini-card">
                <strong>${esc(p.question)}</strong>
                ${p.options.map((o, idx) => {
      const pct = Math.round((o.votes || 0) / totalVotes * 100);
      const picked = p.votedIdx === idx;
      return `
                    <button type="button" class="cl-poll-opt${picked ? " on" : ""}" data-poll="${esc(p.id)}" data-opt="${idx}">
                      <span>${picked ? "\u2713 " : ""}${esc(o.label)}</span>
                      <small>${o.votes || 0} (${pct}%)</small>
                    </button>
                  `;
    }).join("")}
              </div>
            `;
  }).join("") : `<p class="muted">No polls yet. Start one for your clubmates!</p>`}
        </div>
      </section>
    </div>

    <section class="cl-card">
      <div class="cl-row-between">
        <div>
          <h3>\u{1F9ED} Club Expeditions</h3>
          <p class="muted">Dispatch your squad across Kitsune's realms (max 3 active). Use Quick Return (15 \u{1FA99}) to finish immediately.</p>
        </div>
        <span class="cl-badge">Completed: ${st.expeditions?.completedCount || 0}</span>
      </div>
      ${(st.expeditions?.active || []).length ? `
        <div class="cl-grid">
          ${st.expeditions.active.map((a) => {
    const done = Date.now() >= a.endsAt;
    const minsLeft = Math.max(1, Math.ceil((a.endsAt - Date.now()) / 6e4));
    return `
              <article class="cl-mini-card${done ? " cl-mission-ready" : ""}">
                <div class="cl-row-between">
                  <strong>${esc(a.icon)} ${esc(a.name)}</strong>
                  <span class="cl-badge">${done ? "Ready \u2713" : `${minsLeft}m left`}</span>
                </div>
                <div class="cl-actions">
                  ${done ? `<button type="button" class="btn btn-sm btn-accent" data-exp-claim="${esc(a.id)}">Claim Rewards</button>` : `<button type="button" class="btn btn-sm" data-exp-rush="${esc(a.id)}">Quick Return (15 \u{1FA99})</button>`}
                </div>
              </article>
            `;
  }).join("")}
        </div>
      ` : ""}
      <div class="cl-grid">
        ${CLUB_EXPEDITIONS.map((e) => `
          <article class="cl-mini-card">
            <div class="cl-row-between">
              <strong>${e.icon} ${esc(e.name)}</strong>
              <span class="cl-badge">${e.mins}m</span>
            </div>
            <p class="muted">${esc(e.desc)}</p>
            <small>+${e.koban} \u{1FA99} \xB7 +${e.prog} Prog \xB7 +${e.passXp} Pass XP</small>
            <button type="button" class="btn btn-sm btn-accent" data-exp-go="${e.id}">Dispatch Squad</button>
          </article>
        `).join("")}
      </div>
    </section>

    <section class="cl-card">
      <div class="cl-row-between">
        <div>
          <h3>\u{1F4BE} Club Backup &amp; Restore</h3>
          <p class="muted">Export your entire Clubs &amp; Club Wars save as JSON or restore from a previous backup.</p>
        </div>
        <button type="button" class="btn btn-sm btn-accent" id="cl-backup-exp">Copy Backup JSON</button>
      </div>
      <form class="cl-chat-form" id="cl-backup-imp">
        <input class="field" id="cl-backup-in" placeholder="Paste club backup JSON here to restore...">
        <button type="submit" class="btn btn-sm">Restore</button>
      </form>
    </section>
  `;
  $("#cl-pass-all", body)?.addEventListener("click", async () => {
    const res = await claimAllPassTiers();
    if (!res.ok) toast(res.error);
    draw();
  });
  $$("[data-pass]", body).forEach((b) => {
    b.onclick = async () => {
      const res = await claimPassTier(Number(b.dataset.pass));
      if (!res.ok) toast(res.error);
      draw();
    };
  });
  $("#cl-botw-f", body).onsubmit = async (e) => {
    e.preventDefault();
    const res = await setClubBookOfWeek({
      title: $("#cl-botw-title", body).value,
      totalChapters: Number($("#cl-botw-ch", body).value || 10)
    });
    if (!res.ok) return toast(res.error);
    draw();
  };
  $$("[data-botw]", body).forEach((b) => {
    b.onclick = async () => {
      const res = await advanceBookOfWeek(Number(b.dataset.botw));
      if (!res.ok) toast(res.error);
      draw();
    };
  });
  $("#cl-poll-f", body).onsubmit = async (e) => {
    e.preventDefault();
    const res = await createClubPoll({
      question: $("#cl-poll-q", body).value,
      options: $("#cl-poll-o", body).value
    });
    if (!res.ok) return toast(res.error);
    draw();
  };
  $$("[data-poll]", body).forEach((b) => {
    b.onclick = async () => {
      const res = await voteClubPoll(b.dataset.poll, Number(b.dataset.opt));
      if (!res.ok) toast(res.error);
      draw();
    };
  });
  $$("[data-exp-go]", body).forEach((b) => {
    b.onclick = async () => {
      const res = await startClubExpedition(b.dataset.expGo);
      if (!res.ok) toast(res.error);
      draw();
    };
  });
  $$("[data-exp-claim]", body).forEach((b) => {
    b.onclick = async () => {
      const res = await completeClubExpedition(b.dataset.expClaim, false);
      if (!res.ok) toast(res.error);
      draw();
    };
  });
  $$("[data-exp-rush]", body).forEach((b) => {
    b.onclick = async () => {
      const res = await completeClubExpedition(b.dataset.expRush, true);
      if (!res.ok) toast(res.error);
      draw();
    };
  });
  $("#cl-backup-exp", body).onclick = async () => {
    const json = await exportClubBackup();
    await copyText(json, "Club backup JSON copied!");
  };
  $("#cl-backup-imp", body).onsubmit = async (e) => {
    e.preventDefault();
    const res = await importClubBackup($("#cl-backup-in", body).value);
    if (!res.ok) return toast(res.error);
    draw();
  };
}

// town.js
var town_exports = {};
__export(town_exports, {
  mountTown: () => mountTown,
  render: () => render2
});
import { esc as esc2, toast as toast2 } from "../util.js";
import { drawFox } from "../world/art.js";
import { kvGet, kvSet, kvFlush } from "../store.js";
import { NPCS } from "../world/data.js";
import { petSvg } from "../xmas/art.js";
import { species, RARITY } from "../xmas/data.js";
import { loadXmas, xs, isSeason, petLevel, petStage } from "../xmas/core.js";
import * as C from "../town/core.js";
var TW = 64;
var TH = 32;
var calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
var LOOK = { hall: ["#e9dcc2", "#b5433a", 3], cottage: ["#f0e2c6", "#b5603a", 1.2], rowhouse: ["#d9c2a0", "#6a5a8c", 1.8], manor: ["#efe6d6", "#3f5a8a", 2.6], forester: ["#8a6a48", "#3f7a48", 1.1], quarry: ["#8f97a6", "#5a6070", 0.7], farm: ["#c9a24a", "#8a5a2a", 0.35], fishery: ["#b8c8d0", "#2f6f94", 0.9], orchard: ["#5f9e50", "#3f7a3a", 0.4], sawmill: ["#a5703a", "#5a3d28", 1.3], bakery: ["#f2dcc0", "#d9762e", 1.4], tea: ["#f5e4c3", "#a33a35", 1.3], market: ["#7a699e", "#e8862e", 1.1], mason: ["#a8aeb8", "#55586a", 1.3], library: ["#c9a06b", "#3f5a8a", 2.2], bindery: ["#a97b52", "#5c3b75", 1.6], still: ["#7f8894", "#3a7a8a", 2.2], observatory: ["#3a4a70", "#5b4894", 2.4], harbor: ["#c9b48a", "#2c5a8a", 2.1], gardens: ["#7cc88a", "#3f8a58", 1.2], barn: ["#a8452f", "#5a2a20", 1.6] };
var fmt2 = (n) => n >= 1e3 ? (n / 1e3).toFixed(1) + "k" : String(Math.floor(n));
var costHtml = (s, cost) => Object.entries(cost).map(([k, v]) => `<span class="tn-c ${(s.res[k] || 0) >= v ? "" : "no"}"><i style="background:${C.RES[k][1]}"></i>${v}</span>`).join("");
async function render2() {
  location.replace("#world/town");
}
async function mountTown(view, W2 = {}) {
  view.innerHTML = `<div class="tn"><p class="muted">Raising the town\u2026</p></div>`;
  const [saved, stats, world] = await Promise.all([kvGet("town", null), kvGet("stats", { days: {}, finished: [] }), kvGet("world", null), loadXmas().catch(() => null)]);
  if (!view.isConnected) return;
  const s = saved?.v ? { ...C.newTown(), ...saved } : C.newTown(), first = !saved?.v, winter = !!(isSeason() && xs()?.opts?.on);
  const pets = Object.values(xs()?.pets || {}).filter((pet) => species(pet?.sp));
  s.petPower = Object.fromEntries(pets.map((p) => [p.sp, 0.08 + RARITY[species(p.sp)[2]][2] * 0.035 + petLevel(p).level * 6e-3]));
  const pages = Object.values(stats?.days || {}).reduce((a, d) => a + (d.pages || 0), 0), inkNew = C.readInk(s, pages, (stats?.finished || []).length), back = C.advance(s), metIds = Object.keys(W2.met || world?.met || {});
  view.innerHTML = `<div class="tn"><header class="tn-head"><div class="tn-title"><h1>Foxhold</h1><div class="tn-lv"><b id="tn-level"></b><span class="fb-bar"><i id="tn-xp"></i></span></div></div><div class="tn-res" id="tn-res"></div><div class="tn-vit" id="tn-vit"></div><button class="btn btn-sm" type="button" id="tn-leave">Back to Kitsune World</button></header><div id="tn-note"></div><div class="tn-main"><div class="tn-stage" id="tn-stage"><canvas id="tn-c" tabindex="0" aria-label="Your town. W A S D or arrows walk your fox. E builds or selects the tile in front of you. Escape cancels or leaves."></canvas><div class="tn-zoom"><button type="button" id="tn-in" aria-label="Zoom in">+</button><button type="button" id="tn-out" aria-label="Zoom out">\u2212</button><button type="button" id="tn-home" aria-label="Centre the map">\u2302</button></div><div class="tn-hint" id="tn-hint"></div><div class="wd-pad tn-pad" id="tn-pad" aria-hidden="true"><i></i></div><button type="button" class="wd-act tn-use" id="tn-use" aria-label="Use">E</button></div><aside class="tn-side"><nav class="chips" id="tn-tabs"></nav><div id="tn-panel"></div></aside></div></div>`;
  const $5 = (q) => view.querySelector(q), c = $5("#tn-c"), g = c.getContext("2d"), stage = $5("#tn-stage"), panelEl = $5("#tn-panel");
  let tool = "", sel = "", tab2 = "build", cat = "core", cw = 0, ch = 0, zoom = 1, panX = 0, panY = 0, hover = null, cursor = [...C.HALL], drag = null, painting = false, alive = true, raf = 0, dirty = false, confirmDel = false, note = "", A = C.analyse(s), walkers = [], lastPanel = "", fx = C.HALL[0] + 0.5, fy = C.HALL[1] + 1.6, fdx = 0, fdy = 1, fdir = "down", fstep = 0, fmoving = false, petX = fx - 0.6, petY = fy + 0.3, joy = null, freeCam = false;
  const held = /* @__PURE__ */ new Set();
  const solidAt = (x, y) => {
    const X = Math.floor(x), Y = Math.floor(y), t = C.tile(X, Y), cell = s.grid[C.key(X, Y)];
    return t === "void" || t === "pond" || !!(cell && cell.id !== "road");
  };
  if (solidAt(fx, fy)) {
    outer: for (let r = 1; r < 8; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (!solidAt(C.HALL[0] + i + 0.5, C.HALL[1] + j + 0.5)) {
      fx = C.HALL[0] + i + 0.5;
      fy = C.HALL[1] + j + 0.5;
      break outer;
    }
  }
  const crewSpot = (id, i) => {
    const at = s.crew[id];
    if (at && s.grid[at]) {
      const [x, y] = at.split(",").map(Number);
      return [x + 0.85, y + 1.05];
    }
    const a = i * 2.4;
    return [C.HALL[0] + 0.5 + Math.cos(a) * 1.7, C.HALL[1] + 0.5 + Math.sin(a) * 1.7];
  };
  const crewList = () => s.moved.map((id, i) => {
    const p = W2.people?.find((q) => q.id === id), [x, y] = crewSpot(id, i);
    return p ? { id, p, x, y } : null;
  }).filter(Boolean);
  if (first) note = `<strong>Welcome to Foxhold.</strong> Build a Road next to the Town Hall, then put a Cottage, Farm and Forester along it. Anything not linked to the Hall by road won't work.`;
  else if (back.away) {
    const got = Object.entries(back.got).filter(([, v]) => v > 0).map(([k, v]) => `${v} ${C.RES[k][0]}`).join(", ");
    note = `While you were away for ${back.away >= 60 ? Math.round(back.away / 60) + "h" : Math.round(back.away) + "m"}, Foxhold made ${got || "nothing new"}.`;
  }
  if (inkNew >= 1) note += ` Your reading made <strong>${Math.floor(inkNew)} Ink</strong>.`;
  C.dailyContracts(s, (/* @__PURE__ */ new Date()).toDateString());
  const save = () => {
    dirty = true;
  }, persist = () => {
    const { petPower, ...o } = s;
    void petPower;
    kvSet("town", o);
    dirty = false;
  };
  const ping = (n) => document.dispatchEvent(new Event("kitsune:" + n));
  const iso = (x, y) => [(x - y) * TW / 2, (x + y) * TH / 2], fit = () => {
    const r = stage.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    cw = r.width;
    ch = r.height;
    c.width = cw * d;
    c.height = ch * d;
    g.setTransform(d, 0, 0, d, 0, 0);
  }, centre = () => {
    const mapW = (C.W + C.H) * TW / 2, mapH = (C.W + C.H) * TH / 2;
    zoom = Math.max(0.5, Math.min(1.25, Math.min(cw / mapW, ch / (mapH + 60)) * 1.04));
    const [hx, hy] = iso(C.W / 2, C.H / 2);
    panX = cw / 2 - hx * zoom;
    panY = ch / 2 - hy * zoom + 8;
  };
  const focusFox = () => {
    zoom = cw < 620 ? 0.95 : 1.2;
    const [a, b] = iso(fx, fy);
    panX = cw / 2 - a * zoom;
    panY = ch / 2 - b * zoom;
  }, ro = new ResizeObserver(() => {
    const had = cw;
    fit();
    if (!had) focusFox();
  });
  ro.observe(stage);
  fit();
  focusFox();
  const toTile = (px, py) => {
    const a = (px - panX) / zoom / (TW / 2), b = (py - panY) / zoom / (TH / 2);
    return [Math.floor((a + b) / 2), Math.floor((b - a) / 2)];
  };
  function diamond(x, y, fill, stroke) {
    const [a, b] = iso(x, y);
    g.beginPath();
    g.moveTo(a, b);
    g.lineTo(a + TW / 2, b + TH / 2);
    g.lineTo(a, b + TH);
    g.lineTo(a - TW / 2, b + TH / 2);
    g.closePath();
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.stroke();
    }
  }
  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16), q = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
    return `rgb(${q(n >> 16)},${q(n >> 8 & 255)},${q(n & 255)})`;
  };
  function box(a, b, w, h, z, col, roof) {
    const hw = w, hh = w / 2, top = b + TH / 2 - z;
    g.fillStyle = shade(col, 0.78);
    g.beginPath();
    g.moveTo(a - hw, top);
    g.lineTo(a, top + hh);
    g.lineTo(a, top + hh + z);
    g.lineTo(a - hw, top + z);
    g.closePath();
    g.fill();
    g.fillStyle = shade(col, 1);
    g.beginPath();
    g.moveTo(a + hw, top);
    g.lineTo(a, top + hh);
    g.lineTo(a, top + hh + z);
    g.lineTo(a + hw, top + z);
    g.closePath();
    g.fill();
    if (roof) {
      const rz = Math.min(18, 7 + w * 0.28);
      g.fillStyle = shade(roof, 0.82);
      g.beginPath();
      g.moveTo(a - hw - 2, top);
      g.lineTo(a, top - hh - rz + hh);
      g.lineTo(a, top + hh + 2);
      g.closePath();
      g.fill();
      g.fillStyle = roof;
      g.beginPath();
      g.moveTo(a + hw + 2, top);
      g.lineTo(a, top - hh - rz + hh);
      g.lineTo(a, top + hh + 2);
      g.closePath();
      g.fill();
      if (winter) {
        g.fillStyle = "rgba(255,255,255,.85)";
        g.beginPath();
        g.moveTo(a - hw * 0.4, top - rz * 0.55);
        g.lineTo(a, top - rz);
        g.lineTo(a + hw * 0.4, top - rz * 0.55);
        g.lineTo(a, top - rz * 0.25);
        g.closePath();
        g.fill();
      }
    }
  }
  const tree = (a, b, s2, snow, t) => {
    const sw = calm() ? 0 : Math.sin(t / 900 + a) * 1;
    g.fillStyle = "#5a3d28";
    g.fillRect(a - 2, b - 5, 4, 7);
    for (const [h, w] of [[-4, 11], [-11, 9], [-18, 6]]) {
      g.fillStyle = s2;
      g.beginPath();
      g.moveTo(a - w + sw, b + h);
      g.lineTo(a + w + sw, b + h);
      g.lineTo(a + sw, b + h - 12);
      g.fill();
      if (snow) {
        g.fillStyle = "#fff";
        g.beginPath();
        g.moveTo(a - w * 0.4 + sw, b + h - 7);
        g.lineTo(a + w * 0.4 + sw, b + h - 7);
        g.lineTo(a + sw, b + h - 12);
        g.fill();
      }
    }
  };
  function drawBuilding(e, x, y, t, ghost) {
    const id = e.id, [a, b] = iso(x, y), L = LOOK[id], lv = e.lv || 1, sleep = !ghost && !A.live.has(C.key(x, y));
    if (ghost) g.globalAlpha = 0.62;
    else if (sleep) g.globalAlpha = 0.55;
    if (id === "lantern") {
      g.fillStyle = "#3a3744";
      g.fillRect(a - 2, b - 12, 4, 26);
      g.fillStyle = "#ffcf6e";
      g.beginPath();
      g.arc(a, b - 15, 6 + (calm() ? 0 : Math.sin(t / 240 + x) * 0.6), 0, 7);
      g.fill();
      g.fillStyle = "rgba(255,210,120,.2)";
      g.beginPath();
      g.arc(a, b - 15, 18, 0, 7);
      g.fill();
    } else if (id === "park") {
      diamond(x, y, "#6fbe62");
      g.fillStyle = "#7a5a3a";
      g.fillRect(a - 12, b + 18, 16, 3);
      tree(a + 8, b + 16, "#3f8a48", winter, t);
    } else if (id === "statue") {
      box(a, b + 2, 16, 0, 7, "#9ca0ac");
      g.fillStyle = "#c9ccd6";
      g.beginPath();
      g.moveTo(a - 8, b + 8);
      g.quadraticCurveTo(a - 9, b - 18, a, b - 24);
      g.quadraticCurveTo(a + 9, b - 18, a + 8, b + 8);
      g.fill();
      for (let i = -2; i <= 2; i++) {
        g.strokeStyle = "#dfe2ea";
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(a, b + 4);
        g.quadraticCurveTo(a + i * 9, b - 2, a + i * 14, b - 15);
        g.stroke();
      }
    } else if (id === "shrine") {
      g.fillStyle = "#c8322e";
      g.fillRect(a - 18, b - 14, 5, 34);
      g.fillRect(a + 13, b - 14, 5, 34);
      g.fillRect(a - 22, b - 8, 44, 4);
      g.fillStyle = "#1d1d2a";
      g.beginPath();
      g.moveTo(a - 28, b - 20);
      g.quadraticCurveTo(a, b - 12, a + 28, b - 20);
      g.lineTo(a + 24, b - 13);
      g.lineTo(a - 24, b - 13);
      g.fill();
      g.fillStyle = "#ffd27a";
      g.fillRect(a - 3, b + 3, 6, 9);
    } else if (id === "clock") {
      box(a, b + 2, 17, 0, 66, "#b98f5d");
      g.fillStyle = "#4a3160";
      g.beginPath();
      g.moveTo(a - 20, b - 48);
      g.lineTo(a, b - 84);
      g.lineTo(a + 20, b - 48);
      g.lineTo(a, b - 38);
      g.fill();
      g.fillStyle = "#fff5d8";
      g.beginPath();
      g.arc(a + 9, b - 26, 7, 0, 7);
      g.fill();
      g.strokeStyle = "#111";
      g.lineWidth = 1.5;
      const d = new Date(Date.now() - 3e3);
      for (const [q, r] of [[d.getMinutes() / 60, 6], [d.getHours() % 12 / 12, 4]]) {
        g.beginPath();
        g.moveTo(a + 9, b - 26);
        g.lineTo(a + 9 + Math.sin(q * 6.28) * r, b - 26 - Math.cos(q * 6.28) * r);
        g.stroke();
      }
    } else if (id === "farm" || id === "orchard") {
      diamond(x, y, id === "farm" ? winter ? "#d8cdb0" : "#b98f3e" : "#4f8a48");
      if (id === "farm") {
        g.strokeStyle = winter ? "#fff" : "#8a6a2a";
        g.lineWidth = 2;
        for (let i = 1; i < 5; i++) {
          g.beginPath();
          g.moveTo(a - TW / 2 + i * 6.5, b + TH / 2 + i * 3.2);
          g.lineTo(a + i * 6.5, b + i * 3.2);
          g.stroke();
        }
        box(a - 14, b + 5, 9, 0, 9, "#a8452f", "#5a2a20");
      } else for (const [p, q] of [[-14, 18], [12, 18], [0, 10], [0, 27]]) {
        g.fillStyle = "#5a3d28";
        g.fillRect(a + p - 1, b + q - 2, 3, 6);
        g.fillStyle = winter ? "#e8f0f7" : "#4c9a50";
        g.beginPath();
        g.arc(a + p, b + q - 7, 8, 0, 7);
        g.fill();
        g.fillStyle = "#e0343e";
        g.fillRect(a + p - 3, b + q - 9, 3, 3);
      }
    } else if (id === "quarry") {
      diamond(x, y, "#7b8290");
      g.fillStyle = "#5a6070";
      g.beginPath();
      g.ellipse(a, b + 17, 18, 9, 0, 0, 7);
      g.fill();
      g.fillStyle = "#a8aeb8";
      g.fillRect(a + 2, b + 8, 10, 7);
      g.fillRect(a - 13, b + 14, 8, 6);
    } else if (L) {
      const w = id === "hall" ? 28 : id === "manor" ? 27 : 23, z = 16 * L[2] + (lv - 1) * 6;
      box(a, b + 3, w, 0, z, L[0], L[1]);
      const wy = b + TH / 2 + 3 - z + 7, night = darkness() > 0.2;
      g.fillStyle = night ? "#ffd982" : "#7fb6d6";
      for (let i = 0; i < Math.min(3, Math.ceil(L[2])); i++) {
        g.beginPath();
        g.moveTo(a + 6, wy + i * 12 + 4);
        g.lineTo(a + 13, wy + i * 12 + 0.5);
        g.lineTo(a + 13, wy + i * 12 + 7);
        g.lineTo(a + 6, wy + i * 12 + 11);
        g.fill();
        g.beginPath();
        g.moveTo(a - 6, wy + i * 12 + 4);
        g.lineTo(a - 13, wy + i * 12 + 0.5);
        g.lineTo(a - 13, wy + i * 12 + 7);
        g.lineTo(a - 6, wy + i * 12 + 11);
        g.fill();
      }
      g.fillStyle = "#5a3424";
      g.beginPath();
      g.moveTo(a + 4, b + TH / 2 + 12);
      g.lineTo(a + 11, b + TH / 2 + 8);
      g.lineTo(a + 11, b + TH / 2 - 3);
      g.lineTo(a + 4, b + TH / 2 + 1);
      g.fill();
      if (["bakery", "tea", "sawmill", "still", "hall", "cottage"].includes(id) && !calm() && !sleep && !ghost) {
        for (let i = 0; i < 3; i++) {
          const k = (t / 1400 + i / 3 + x * 0.13) % 1;
          g.fillStyle = `rgba(240,240,245,${0.45 * (1 - k)})`;
          g.beginPath();
          g.arc(a - 9 + Math.sin(k * 5) * 3, b - z - 2 - k * 24, 3 + k * 5, 0, 7);
          g.fill();
        }
      }
      if (id === "market") {
        for (let i = 0; i < 4; i++) {
          g.fillStyle = i % 2 ? "#fff" : "#e8862e";
          g.fillRect(a - 20 + i * 10, b + 8 - z * 0.1, 10, 5);
        }
      }
      if (id === "hall") {
        g.strokeStyle = "#333";
        g.beginPath();
        g.moveTo(a, b - z - 8);
        g.lineTo(a, b - z - 26);
        g.stroke();
        g.fillStyle = "#e0482c";
        g.beginPath();
        g.moveTo(a, b - z - 26);
        g.lineTo(a + 14, b - z - 21);
        g.lineTo(a, b - z - 16);
        g.fill();
      }
    }
    if (lv > 1 && !ghost) {
      g.fillStyle = "#ffd27a";
      g.font = "900 10px system-ui";
      g.textAlign = "center";
      g.fillText("\u2605".repeat(lv - 1), a, b + TH + 2);
    }
    if (sleep) {
      g.globalAlpha = 1;
      g.fillStyle = "#e0343e";
      g.beginPath();
      g.arc(a + 15, b - 8, 8, 0, 7);
      g.fill();
      g.fillStyle = "#fff";
      g.font = "900 11px system-ui";
      g.textAlign = "center";
      g.fillText("!", a + 15, b - 4);
    }
    g.globalAlpha = 1;
  }
  const darkness = () => {
    const h = (/* @__PURE__ */ new Date()).getHours() + (/* @__PURE__ */ new Date()).getMinutes() / 60;
    return h >= 21 || h < 5 ? 0.42 : h >= 17 ? (h - 17) / 4 * 0.42 : h < 7 ? (7 - h) / 2 * 0.42 : 0;
  };
  const TC = winter ? { grass: "#dfe9f2", grass2: "#e8f0f7", forest: "#c9dbe4", rock: "#c2c9d4", pond: "#7fb8dc" } : { grass: "#79b863", grass2: "#6fae5a", forest: "#4f8a50", rock: "#8d939e", pond: "#3d8fc4" };
  function spawnWalkers() {
    const roads = Object.entries(s.grid).filter(([k, v]) => v.id === "road" && A.live.has(k)).map(([k]) => k.split(",").map(Number));
    const want = Math.min(26, Math.floor(A.pop / 3));
    if (!roads.length) {
      walkers = [];
      return;
    }
    while (walkers.length < want) {
      const r = roads[Math.floor(Math.random() * roads.length)];
      walkers.push({ x: r[0] + 0.5, y: r[1] + 0.5, tx: r[0] + 0.5, ty: r[1] + 0.5, c: ["#e8862e", "#c9762e", "#f4f6fa", "#8a5a3a"][walkers.length % 4], p: Math.random() * 6 });
    }
    walkers.length = Math.min(walkers.length, want);
  }
  function moveWalkers(dt) {
    if (calm()) return;
    for (const w of walkers) {
      const d = Math.hypot(w.tx - w.x, w.ty - w.y);
      if (d < 0.04) {
        const X = Math.floor(w.x), Y = Math.floor(w.y), opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => s.grid[C.key(X + a, Y + b)]?.id === "road");
        if (opts.length) {
          const o = opts[Math.floor(Math.random() * opts.length)];
          w.tx = X + o[0] + 0.5;
          w.ty = Y + o[1] + 0.5;
        }
      } else {
        w.x += (w.tx - w.x) / d * Math.min(d, 1.15 * dt);
        w.y += (w.ty - w.y) / d * Math.min(d, 1.15 * dt);
      }
    }
  }
  let flakes = Array.from({ length: 70 }, (_, i) => ({ x: i * 97 % 1400, y: i * 61 % 900, v: 16 + i % 5 * 7 })), lastT = performance.now();
  function moveFox(dt) {
    let ax = 0, ay = 0;
    if (held.has("a") || held.has("ArrowLeft")) ax--;
    if (held.has("d") || held.has("ArrowRight")) ax++;
    if (held.has("w") || held.has("ArrowUp")) ay--;
    if (held.has("s") || held.has("ArrowDown")) ay++;
    if (joy && Math.hypot(joy.x, joy.y) > 0.18) {
      ax = joy.x;
      ay = joy.y;
    }
    fmoving = !!(ax || ay);
    if (fmoving) {
      const m = Math.max(1, Math.hypot(ax, ay)), sx = ax / m, sy = ay / m, dx = sx + sy * 1.15, dy = sy * 1.15 - sx, d = Math.max(1e-3, Math.hypot(dx, dy)), v = (held.has("Shift") ? 6.2 : 4.1) * dt * Math.min(1, Math.hypot(sx, sy) + 0.2), nx = fx + dx / d * v, ny = fy + dy / d * v;
      if (!solidAt(nx, fy)) fx = nx;
      if (!solidAt(fx, ny)) fy = ny;
      fdx = dx / d;
      fdy = dy / d;
      fdir = Math.abs(sx) > Math.abs(sy) ? sx < 0 ? "left" : "right" : sy < 0 ? "up" : "down";
      fstep += dt * 13;
      freeCam = false;
      hover = null;
      const fr = [Math.floor(fx + fdx * 0.85), Math.floor(fy + fdy * 0.85)];
      cursor = fr[0] === Math.floor(fx) && fr[1] === Math.floor(fy) ? [Math.floor(fx + Math.sign(Math.round(fdx))), Math.floor(fy + Math.sign(Math.round(fdy)))] : fr;
    }
    if (!freeCam) {
      const [a, b] = iso(fx, fy), tx = cw / 2 - a * zoom, ty = ch / 2 - b * zoom, k = Math.min(1, dt * 6);
      panX += (tx - panX) * k;
      panY += (ty - panY) * k;
    }
    const pd = Math.hypot(fx - petX, fy - petY);
    if (pd > 0.9) {
      petX += (fx - petX) / pd * Math.min(pd - 0.9, 5 * dt);
      petY += (fy - petY) / pd * Math.min(pd - 0.9, 5 * dt);
    }
  }
  function frame(t) {
    if (!alive) return;
    const dt = Math.min(0.05, (t - lastT) / 1e3);
    lastT = t;
    moveWalkers(dt);
    moveFox(dt);
    g.save();
    g.setTransform(Math.min(2, devicePixelRatio || 1), 0, 0, Math.min(2, devicePixelRatio || 1), 0, 0);
    const sky = g.createLinearGradient(0, 0, 0, ch);
    sky.addColorStop(0, winter ? "#28406f" : "#4d86b8");
    sky.addColorStop(1, winter ? "#536e9e" : "#86b8d6");
    g.fillStyle = sky;
    g.fillRect(0, 0, cw, ch);
    g.translate(panX, panY);
    g.scale(zoom, zoom);
    g.lineWidth = 1;
    const [ex, ey] = iso(C.W, 0), [wx, wy] = iso(0, C.H), [sx, sy] = iso(C.W, C.H);
    g.fillStyle = "#5c4432";
    g.beginPath();
    g.moveTo(wx, wy);
    g.lineTo(sx, sy);
    g.lineTo(ex, ey);
    g.lineTo(ex, ey + 18);
    g.lineTo(sx, sy + 18);
    g.lineTo(wx, wy + 18);
    g.closePath();
    g.fill();
    for (let y = 0; y < C.H; y++) for (let x = 0; x < C.W; x++) {
      const k = C.tile(x, y), cell = s.grid[C.key(x, y)];
      if (k === "pond") {
        diamond(x, y, TC.pond);
        if (!calm()) {
          const [a, b] = iso(x, y);
          g.strokeStyle = "rgba(255,255,255,.4)";
          g.beginPath();
          g.ellipse(a, b + TH / 2, 7 + Math.sin(t / 700 + x + y) * 3, 2, 0, 0, 7);
          g.stroke();
        }
      } else diamond(x, y, cell?.id === "road" ? winter ? "#b9a68a" : "#cfae7d" : k === "grass" ? (x + y) % 2 ? TC.grass : TC.grass2 : TC[k], "rgba(0,0,0,.05)");
      if (cell?.id === "road") {
        const [a, b] = iso(x, y);
        g.fillStyle = "rgba(0,0,0,.09)";
        g.fillRect(a - 2, b + TH / 2 - 1, 4, 2);
      }
    }
    const list = [];
    for (let y = 0; y < C.H; y++) for (let x = 0; x < C.W; x++) {
      const k = C.tile(x, y), cell = s.grid[C.key(x, y)], d = x + y;
      if (cell && cell.id !== "road") list.push([d, () => drawBuilding(cell, x, y, t)]);
      else if (!cell && k === "forest") list.push([d, () => {
        const [a, b] = iso(x, y);
        tree(a - 6, b + 16, "#2f6b48", winter, t);
        tree(a + 9, b + 22, "#37804f", winter, t);
      }]);
      else if (!cell && k === "rock") list.push([d, () => {
        const [a, b] = iso(x, y);
        g.fillStyle = "#6f7682";
        g.beginPath();
        g.moveTo(a - 16, b + 22);
        g.lineTo(a - 6, b + 4);
        g.lineTo(a + 8, b + 7);
        g.lineTo(a + 17, b + 22);
        g.closePath();
        g.fill();
        g.fillStyle = winter ? "#fff" : "#9ca3ae";
        g.beginPath();
        g.moveTo(a - 9, b + 9);
        g.lineTo(a - 6, b + 4);
        g.lineTo(a + 8, b + 7);
        g.lineTo(a + 10, b + 11);
        g.fill();
      }]);
    }
    for (const w of walkers) {
      const d = w.x + w.y - 1, [a, b] = iso(w.x, w.y);
      list.push([d, () => {
        const h = calm() ? 0 : Math.abs(Math.sin(t / 130 + w.p)) * 2;
        g.fillStyle = "rgba(0,0,0,.2)";
        g.beginPath();
        g.ellipse(a, b + 1, 4, 2, 0, 0, 7);
        g.fill();
        g.fillStyle = w.c;
        g.beginPath();
        g.arc(a, b - 4 - h, 4, 0, 7);
        g.fill();
        g.beginPath();
        g.moveTo(a - 4, b - 7 - h);
        g.lineTo(a - 3, b - 12 - h);
        g.lineTo(a, b - 8 - h);
        g.lineTo(a + 3, b - 12 - h);
        g.lineTo(a + 4, b - 7 - h);
        g.fill();
      }]);
    }
    for (const r of crewList()) {
      const [a, b] = iso(r.x, r.y);
      list.push([r.x + r.y - 0.7, () => {
        g.fillStyle = "rgba(0,0,0,.25)";
        g.beginPath();
        g.ellipse(a, b + 1, 9, 4, 0, 0, 7);
        g.fill();
        if (r.p.img?.complete && r.p.img.naturalWidth) g.drawImage(r.p.img, a - 17, b - 44, 34, 48);
      }]);
    }
    if (W2.petImg?.complete && W2.petImg.naturalWidth) {
      const [a, b] = iso(petX, petY);
      list.push([petX + petY - 0.7, () => g.drawImage(W2.petImg, a - 15, b - 25, 30, 30)]);
    }
    {
      const [a, b] = iso(fx, fy);
      list.push([fx + fy - 0.65, () => {
        g.save();
        g.translate(a, b - 12);
        g.scale(0.82, 0.82);
        drawFox(g, 0, 0, fdir, fstep, W2.fur || "#e0782c", W2.tails || 1, W2.hat || "", calm() ? 0 : t, fmoving);
        g.restore();
      }]);
    }
    list.sort((p, q) => p[0] - q[0]);
    for (const q of list) q[1]();
    const at = hover || cursor;
    if (at && at[0] >= 0 && at[1] >= 0 && at[0] < C.W && at[1] < C.H) {
      const bad = tool ? C.canPlace(s, tool, at[0], at[1]) : "";
      diamond(at[0], at[1], tool ? bad ? "rgba(224,52,62,.42)" : "rgba(80,230,130,.42)" : "rgba(255,255,255,.22)", tool ? bad ? "#e0343e" : "#4fe08a" : "#fff");
      if (tool && tool !== "road" && !bad) drawBuilding({ id: tool, lv: 1 }, at[0], at[1], t, true);
    }
    if (sel) {
      const [x, y] = sel.split(",").map(Number);
      g.lineWidth = 2.5;
      diamond(x, y, null, "#ffd27a");
      g.lineWidth = 1;
    }
    g.restore();
    const dk = darkness();
    if (dk > 0.01) {
      g.fillStyle = `rgba(14,16,58,${dk})`;
      g.fillRect(0, 0, cw, ch);
    }
    if (winter && !calm()) {
      g.fillStyle = "rgba(255,255,255,.8)";
      for (const f of flakes) {
        f.y += f.v * dt;
        f.x += Math.sin(t / 900 + f.v) * 0.3;
        if (f.y > ch) {
          f.y = -4;
          f.x = Math.random() * cw;
        }
        g.fillRect(f.x % cw, f.y, 2.5, 2.5);
      }
    }
    raf = requestAnimationFrame(frame);
  }
  const hint = () => {
    $5("#tn-hint").textContent = tool ? `Building: ${C.BUILD[tool].name}. Face a tile and press E, or click it${tool === "road" ? " and drag" : ""}. Esc to stop.` : "W A S D to walk \xB7 E to use what's in front of you \xB7 Click to build or inspect";
  };
  function hudUp() {
    A = C.analyse(s);
    const r = C.rates(s, A);
    $5("#tn-level").textContent = `Level ${s.level}`;
    $5("#tn-xp").style.cssText = `width:${s.xp / C.needXp(s.level) * 100}%;background:#7fe0ff`;
    $5("#tn-res").innerHTML = Object.entries(C.RES).map(([k, v]) => `<span title="${v[0]}, storage ${A.cap}"><i style="background:${v[1]}"></i><b>${fmt2(s.res[k] || 0)}</b><small>${v[0]}</small><em class="${r[k] < -0.01 ? "neg" : ""}">${r[k] >= 0 ? "+" : ""}${r[k].toFixed(1)}/m</em></span>`).join("");
    const mood = A.happy >= 70 ? "Delighted" : A.happy >= 50 ? "Content" : A.happy >= 30 ? "Grumbling" : "Miserable";
    $5("#tn-vit").innerHTML = `<span><b>${A.pop}</b> foxes</span><span><b>${Math.min(A.pop, A.jobs)}/${A.jobs}</b> jobs</span><span title="Happiness changes how hard everyone works"><b>${Math.round(A.happy)}</b> ${mood}</span>`;
    spawnWalkers();
    const e = C.EVENTS.find((x) => x.id === s.event);
    const n = (e ? `<div class="tn-event"><div><strong>${esc2(e.t)}</strong><p>${esc2(e.x)}</p></div><div>${e.c.map((x, i) => `<button class="btn btn-sm" type="button" data-ev="${i}">${esc2(x[0])}</button>`).join("")}</div></div>` : "") + (note ? `<div class="tn-note"><span>${note}</span><button class="btn btn-sm" type="button" id="tn-x">Dismiss</button></div>` : "");
    const box2 = $5("#tn-note");
    if (box2.dataset.h !== n) {
      box2.dataset.h = n;
      box2.innerHTML = n;
      box2.querySelectorAll("[data-ev]").forEach((b) => b.onclick = () => {
        const m = C.answer(s, +b.dataset.ev);
        if (m) return toast2(m);
        ping("choice");
        save();
        refresh();
      });
      const x = box2.querySelector("#tn-x");
      if (x) x.onclick = () => {
        note = "";
        hudUp();
      };
    }
  }
  function panelHtml() {
    if (sel && s.grid[sel]) {
      const cell = s.grid[sel], b = C.BUILD[cell.id], row = A.rows.find((x) => x.k === sel), on = A.live.has(sel), up = C.upgradeCost(s, cell), crew = Object.entries(s.crew).find(([, at]) => at === sel)?.[0] || "", pet = Object.entries(s.pets).find(([, at]) => at === sel)?.[0] || "", power = row ? Math.round(row.m * 100) : 0;
      const flows = row ? [...Object.entries(b.use).map(([k, v]) => `-${(v * row.m * 0.8).toFixed(1)} ${C.RES[k][0]}`), ...Object.entries(b.out).map(([k, v]) => `+${(v * row.m).toFixed(1)} ${C.RES[k][0]}`), ...b.perPop ? [`+${(b.perPop * A.pop * row.m).toFixed(1)} Coin`] : []].join(", ") : "";
      const free = NPCS.filter((n) => s.moved.includes(n[0]) && (!s.crew[n[0]] || s.crew[n[0]] === sel)), freePets = pets.filter((p) => !s.pets[p.sp] || s.pets[p.sp] === sel);
      return `<article class="tn-card"><header><h2>${esc2(b.name)}${cell.lv > 1 ? ` ${"\u2605".repeat(cell.lv - 1)}` : ""}</h2><button class="btn btn-sm" type="button" id="tn-close">Close</button></header><p class="muted">${esc2(b.text || "")}</p>${on ? "" : `<p class="tn-warn">Not connected. Link it to the Town Hall with a road.</p>`}${row ? `<dl><div><dt>Working at</dt><dd>${power}%</dd></div><div><dt>Per minute</dt><dd>${esc2(flows) || "\u2013"}</dd></div></dl>` : ""}${b.homes ? `<p>Houses ${Math.round(b.homes * (1 + (cell.lv - 1) * 0.65))} foxes.</p>` : ""}${b.jobs ? `<label class="tn-sel">Resident in charge<select id="tn-crew"><option value="">Nobody</option>${free.map((n) => `<option value="${n[0]}" ${crew === n[0] ? "selected" : ""}>${esc2(n[2])}${C.CREW[n[0]] === cell.id ? " (expert)" : ""}</option>`).join("")}</select></label>${pets.length ? `<label class="tn-sel">Pet helper<select id="tn-pet"><option value="">None</option>${freePets.map((p) => `<option value="${p.sp}" ${pet === p.sp ? "selected" : ""}>${esc2(p.name)} (+${Math.round(s.petPower[p.sp] * 100)}%)</option>`).join("")}</select></label>` : ""}` : ""}<div class="tn-acts">${up ? `<button class="btn btn-sm${C.canPay(s, up) ? " btn-accent" : ""}" type="button" id="tn-up" ${C.canPay(s, up) ? "" : "disabled"}>Upgrade ${costHtml(s, up)}</button>` : ""}${cell.id !== "hall" ? `<button class="btn btn-sm" type="button" id="tn-del">${confirmDel ? "Really demolish?" : "Demolish"}</button>` : ""}</div></article>`;
    }
    if (tab2 === "build") return `<div class="chips tn-cats">${C.CATS.map(([k, l]) => `<button class="chip${k === cat ? " on" : ""}" type="button" data-cat="${k}">${l}</button>`).join("")}</div><div class="tn-list">${Object.entries(C.BUILD).filter(([k, b]) => b.cat === cat && k !== "hall").map(([k, b]) => {
      const lock = b.unlock > s.level, cost = C.scaledCost(s, k);
      return `<button type="button" class="${tool === k ? "on" : ""}${lock ? " lock" : ""}" data-b="${k}" ${lock ? "disabled" : ""}><strong>${esc2(b.name)}</strong><small>${lock ? `Unlocks at level ${b.unlock}` : esc2(b.text || "")}</small><span>${lock ? "" : costHtml(s, cost)}${b.jobs ? `<em>${b.jobs} jobs</em>` : ""}</span></button>`;
    }).join("")}</div>`;
    if (tab2 === "orders") return `<p class="muted">Towns across the country need supplies. New orders every day.</p><div class="tn-list">${s.contracts.map((x, i) => `<article class="${x.done ? "done" : ""}"><strong>${esc2(x.from)} wants ${x.n} ${C.RES[x.res][0]}</strong><small>Pays ${x.val} ${C.RES[x.pays][0]} and ${x.xp} XP \xB7 you have ${fmt2(s.res[x.res] || 0)}</small><button class="btn btn-sm${!x.done && s.res[x.res] >= x.n ? " btn-accent" : ""}" type="button" data-o="${i}" ${x.done || s.res[x.res] < x.n ? "disabled" : ""}>${x.done ? "Delivered" : "Send it"}</button></article>`).join("")}</div>`;
    if (tab2 === "folk") {
      const room = Math.floor(A.pop / 8) - s.moved.length, cost = C.moveInCost(s);
      return `<p class="muted">Anyone you've met on your travels can move here and run a building. Experts give +70%, others +35%. You have room for ${Math.max(0, room)} more (one per 8 foxes).</p><div class="tn-list">${NPCS.filter((n) => C.CREW[n[0]]).map((n) => {
        const here = s.moved.includes(n[0]), met = metIds.includes(n[0]), job = C.BUILD[C.CREW[n[0]]]?.name;
        return `<article class="${here ? "done" : ""}"><strong>${met || here ? esc2(n[2]) : "???"}</strong><small>${met || here ? `Expert: ${esc2(job)}${here ? s.crew[n[0]] ? " \xB7 working" : " \xB7 free" : ""}` : "Meet them in Kitsune World"}</small>${here ? `<span class="pill">Lives here</span>` : `<button class="btn btn-sm" type="button" data-m="${n[0]}" ${met && room > 0 && s.res.coin >= cost ? "" : "disabled"}>Invite \xB7 ${cost} coin</button>`}</article>`;
      }).join("")}</div>`;
    }
    if (tab2 === "learn") return `<p class="muted">Research costs Ink. Every 2 pages you read in Kitsune makes 1 Ink, and every finished title makes 20.</p><div class="tn-list">${Object.entries(C.TECH).map(([k, t]) => `<article class="${s.tech[k] ? "done" : ""}"><strong>${esc2(t[0])}</strong><small>${esc2(t[2])}${s.level < t[3] ? ` \xB7 needs level ${t[3]}` : ""}</small>${s.tech[k] ? `<span class="pill">Known</span>` : `<button class="btn btn-sm${s.level >= t[3] && s.res.ink >= t[1] ? " btn-accent" : ""}" type="button" data-t="${k}" ${s.level >= t[3] && s.res.ink >= t[1] ? "" : "disabled"}>${t[1]} Ink</button>`}</article>`).join("")}</div>`;
    const day = (/* @__PURE__ */ new Date()).toDateString(), sent = s.sent.day === day ? s.sent.n : 0;
    return `<p class="muted">Turn town coin into mon for the rest of Kitsune World. 10 coin makes 1 mon, up to 100 mon a day.</p><p><strong>${sent}</strong> of 100 mon sent today</p><div class="tn-acts"><button class="btn btn-sm btn-accent" type="button" data-send="10" ${s.res.coin >= 100 && sent + 10 <= 100 ? "" : "disabled"}>Send 10 mon (100 coin)</button><button class="btn btn-sm" type="button" data-send="1" ${s.res.coin >= 10 && sent < 100 ? "" : "disabled"}>Send 1 mon (10 coin)</button></div>`;
  }
  function panelUp(force) {
    const tabs = [["build", "Build"], ["orders", `Orders ${s.contracts.filter((x2, i) => !x2.done && s.res[x2.res] >= x2.n && i >= 0).length || ""}`.trim()], ["folk", `Residents ${s.moved.length}`], ["learn", "Research"], ["trade", "Trade"]];
    $5("#tn-tabs").innerHTML = tabs.map(([k, l]) => `<button class="chip${k === tab2 && !sel ? " on" : ""}" type="button" data-tab="${k}">${l}</button>`).join("");
    view.querySelectorAll("[data-tab]").forEach((b) => b.onclick = () => {
      tab2 = b.dataset.tab;
      sel = "";
      refresh(true);
    });
    const html = panelHtml();
    if (!force && html === lastPanel) return;
    if (panelEl.contains(document.activeElement) && document.activeElement.tagName === "SELECT") return;
    lastPanel = html;
    panelEl.innerHTML = html;
    panelEl.querySelectorAll("[data-cat]").forEach((b) => b.onclick = () => {
      cat = b.dataset.cat;
      refresh(true);
    });
    panelEl.querySelectorAll("[data-b]").forEach((b) => b.onclick = () => {
      tool = tool === b.dataset.b ? "" : b.dataset.b;
      sel = "";
      hint();
      refresh(true);
      c.focus({ preventScroll: true });
    });
    panelEl.querySelectorAll("[data-o]").forEach((b) => b.onclick = () => {
      if (C.deliver(s, +b.dataset.o)) {
        ping("done");
        save();
        refresh(true);
      }
    });
    panelEl.querySelectorAll("[data-m]").forEach((b) => b.onclick = () => {
      if (C.moveIn(s, b.dataset.m)) {
        ping("done");
        toast2(`${NPCS.find((n) => n[0] === b.dataset.m)[2]} moved in. Select a building to put them to work.`);
        save();
        refresh(true);
      }
    });
    panelEl.querySelectorAll("[data-t]").forEach((b) => b.onclick = () => {
      if (C.research(s, b.dataset.t)) {
        ping("done");
        save();
        refresh(true);
      }
    });
    panelEl.querySelectorAll("[data-send]").forEach((b) => b.onclick = async () => {
      const n = +b.dataset.send, day = (/* @__PURE__ */ new Date()).toDateString(), sent = s.sent.day === day ? s.sent.n : 0;
      if (s.res.coin < n * 10 || sent + n > 100) return;
      if (W2.addMon) W2.addMon(n);
      else {
        const w = await kvGet("world", null) || {};
        w.mon = (w.mon || 0) + n;
        kvSet("world", w);
      }
      s.res.coin -= n * 10;
      s.sent = { day, n: sent + n };
      ping("done");
      save();
      refresh(true);
    });
    const x = $5("#tn-close");
    if (x) x.onclick = () => {
      sel = "";
      confirmDel = false;
      refresh(true);
    };
    const up = $5("#tn-up");
    if (up) up.onclick = () => {
      if (C.upgrade(s, sel)) {
        ping("done");
        save();
        refresh(true);
      }
    };
    const del = $5("#tn-del");
    if (del) del.onclick = () => {
      if (!confirmDel) {
        confirmDel = true;
        return refresh(true);
      }
      C.remove(s, sel);
      sel = "";
      confirmDel = false;
      ping("choice");
      save();
      refresh(true);
    };
    const cr = $5("#tn-crew");
    if (cr) cr.onchange = () => {
      C.assign(s, "crew", cr.value, sel);
      save();
      cr.blur();
      refresh(true);
    };
    const pe = $5("#tn-pet");
    if (pe) pe.onchange = () => {
      C.assign(s, "pet", pe.value, sel);
      save();
      pe.blur();
      refresh(true);
    };
  }
  const refresh = (force) => {
    hudUp();
    panelUp(force);
  };
  function talkNear() {
    const r = crewList().find((q) => Math.hypot(q.x - fx, q.y - fy) < 1.25);
    if (!r) return false;
    const lines = r.p.n[7];
    r.p.line = (r.p.line || 0) + 1;
    note = `<strong>${esc2(r.p.n[2])}:</strong> ${esc2(lines[r.p.line % lines.length])}`;
    ping("blip");
    hudUp();
    return true;
  }
  function act(x, y) {
    if (x < 0 || y < 0 || x >= C.W || y >= C.H) return;
    const k = C.key(x, y);
    if (tool) {
      const lv = s.level, bad = C.canPlace(s, tool, x, y);
      if (bad) {
        if (!painting) toast2(bad);
        return;
      }
      C.place(s, tool, x, y);
      ping(tool === "road" ? "blip" : "done");
      save();
      if (s.level > lv) toast2(`Foxhold reached level ${s.level}!`);
      refresh(true);
      return;
    }
    if (s.grid[k] && s.grid[k].id !== "road") {
      sel = k;
      confirmDel = false;
      ping("choice");
      refresh(true);
    } else if (s.grid[k]?.id === "road") {
      sel = k;
      confirmDel = false;
      refresh(true);
    } else if (sel) {
      sel = "";
      refresh(true);
    }
  }
  const pos = (e) => {
    const r = c.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }, ptrs = /* @__PURE__ */ new Map();
  let pinch = 0;
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    ptrs.set(e.pointerId, pos(e));
    const [x, y] = pos(e);
    drag = { x, y, px: panX, py: panY, moved: 0 };
    painting = false;
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      pinch = Math.hypot(a[0] - b[0], a[1] - b[1]);
    }
  };
  c.onpointermove = (e) => {
    const [x, y] = pos(e);
    if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, [x, y]);
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / pinch);
      pinch = d;
      if (drag) drag.moved = 9;
      return;
    }
    if (e.pointerType !== "touch") hover = toTile(x, y);
    if (!drag) return;
    const dx = x - drag.x, dy = y - drag.y;
    drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
    if (tool === "road" && e.pointerType !== "touch") {
      painting = true;
      const t = toTile(x, y);
      if (!s.grid[C.key(...t)]) act(...t);
    } else if (drag.moved > 5) {
      freeCam = true;
      panX = drag.px + dx;
      panY = drag.py + dy;
    }
  };
  c.onpointerup = c.onpointercancel = (e) => {
    ptrs.delete(e.pointerId);
    if (ptrs.size) {
      pinch = 0;
      return;
    }
    const d = drag;
    drag = null;
    if (e.type === "pointerup" && d && d.moved <= 5 && !painting) {
      const [x, y] = pos(e);
      const t = toTile(x, y);
      cursor = t;
      act(...t);
    }
    painting = false;
  };
  c.onpointerleave = () => {
    hover = null;
  };
  const zoomAt = (x, y, f) => {
    freeCam = true;
    const z = Math.max(0.42, Math.min(2.2, zoom * f)), k = z / zoom;
    panX = x - (x - panX) * k;
    panY = y - (y - panY) * k;
    zoom = z;
  };
  c.addEventListener("wheel", (e) => {
    e.preventDefault();
    const [x, y] = pos(e);
    zoomAt(x, y, e.deltaY < 0 ? 1.12 : 0.89);
  }, { passive: false });
  $5("#tn-in").onclick = () => zoomAt(cw / 2, ch / 2, 1.2);
  $5("#tn-out").onclick = () => zoomAt(cw / 2, ch / 2, 0.83);
  $5("#tn-home").onclick = () => {
    freeCam = true;
    centre();
  };
  const leave = () => W2.onLeave?.();
  $5("#tn-leave").onclick = leave;
  const onKey = (e) => {
    if (!alive || !view.contains(e.target) || e.isComposing || e.metaKey || e.ctrlKey || e.altKey || document.querySelector(".modal, #reader:not([hidden]), #book:not([hidden]), .pop") || e.target.closest?.("input,textarea,select,[contenteditable]") || e.key === "Tab") return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    e.stopPropagation();
    if (["w", "a", "s", "d", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Shift"].includes(k)) {
      e.preventDefault();
      held.add(k);
      return;
    }
    if (k === "Escape") {
      e.preventDefault();
      if (e.repeat) return;
      if (tool || sel) {
        tool = "";
        sel = "";
        confirmDel = false;
        hint();
        refresh(true);
      } else leave();
      return;
    }
    if (k === "e" || (k === "Enter" || k === " ") && document.activeElement === c) {
      e.preventDefault();
      if (!e.repeat && (tool || !talkNear())) act(...cursor);
    }
  }, onUp = (e) => held.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key), onBlur = () => held.clear();
  document.addEventListener("keydown", onKey, true);
  document.addEventListener("keyup", onUp, true);
  addEventListener("blur", onBlur);
  const pad = $5("#tn-pad"), knob = pad.querySelector("i");
  pad.onpointerdown = (e) => {
    pad.setPointerCapture(e.pointerId);
    joy = { x: 0, y: 0 };
    pad.onpointermove(e);
  };
  pad.onpointermove = (e) => {
    if (!joy) return;
    const r = pad.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2), m = Math.max(1, Math.hypot(x, y));
    joy = { x: x / m, y: y / m };
    knob.style.transform = `translate(${joy.x * 30}px,${joy.y * 30}px)`;
  };
  pad.onpointerup = pad.onpointercancel = () => {
    joy = null;
    knob.style.transform = "";
  };
  $5("#tn-use").onclick = () => {
    if (tool || !talkNear()) act(...cursor);
  };
  const tick = setInterval(() => {
    const before = s.level;
    C.advance(s);
    if (s.level !== before) toast2(`Foxhold reached level ${s.level}!`);
    save();
    refresh();
  }, 1e3), saver = setInterval(() => {
    if (dirty) persist();
  }, 5e3);
  view.querySelector(".tn").__town = { s, C, act, refresh, fox: () => ({ x: fx, y: fy, cursor }), tp: (x, y) => {
    fx = x;
    fy = y;
  }, face: (x, y) => {
    cursor = [x, y];
  }, get A() {
    return A;
  }, setTool: (t) => {
    tool = t;
    hint();
    refresh(true);
  }, get sel() {
    return sel;
  } };
  hint();
  refresh(true);
  raf = requestAnimationFrame(frame);
  persist();
  c.focus({ preventScroll: true });
  return () => {
    if (!alive) return;
    alive = false;
    cancelAnimationFrame(raf);
    clearInterval(tick);
    clearInterval(saver);
    ro.disconnect();
    document.removeEventListener("keydown", onKey, true);
    document.removeEventListener("keyup", onUp, true);
    removeEventListener("blur", onBlur);
    C.advance(s);
    persist();
    kvFlush();
  };
}

// story.js
var story_exports = {};
__export(story_exports, {
  GAMES: () => GAMES,
  render: () => render3
});
import { $ as $2, esc as esc3, toast as toast3, topModal } from "../util.js";
import { kvGet as kvGet2, kvSet as kvSet2, settings } from "../store.js";
import { setCrumbs as setCrumbs2 } from "../main.js";
var GAMES = ["the-midwinter-parcel", "the-thirteenth-letter"];
var cache = /* @__PURE__ */ new Map();
var load = async (id) => {
  if (!cache.has(id)) {
    const r = await fetch(`/originals/interactive/${id}.json`);
    if (!r.ok) throw new Error("That story didn't load. Check your connection and try again.");
    cache.set(id, await r.json());
  }
  return cache.get(id);
};
var allSaves = async () => await kvGet2("gamebooks", {}) || {};
var blank = (g) => ({ node: g.start, flags: [], hist: [], endings: {}, seen: [g.start], taken: [], at: Date.now() });
var put = async (id, s) => {
  if (settings.incognito) return;
  const all = await allSaves();
  all[id] = { ...s, at: Date.now() };
  kvSet2("gamebooks", all);
};
var allEndings = (g) => Object.values(g.nodes).filter((n) => n.end).map((n) => n.end);
var open = (c, f) => (c.need || []).every((x) => f.includes(x)) && !(c.not || []).some((x) => f.includes(x));
var CSS = `<style>.sg-wrap{max-width:44rem;margin:0 auto}.sg-card{display:block;padding:18px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:inherit;text-decoration:none}.sg-card:hover{border-color:var(--muted)}.sg-bar{height:6px;border-radius:99px;background:var(--line);overflow:hidden}.sg-bar i{display:block;height:100%;background:var(--accent)}.sg-top{display:flex;gap:6px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:12px}.sg-items{display:flex;gap:5px;flex-wrap:wrap;min-height:26px;margin-bottom:14px}.sg-item{font:600 12px system-ui;padding:3px 9px;border-radius:99px;border:1px solid var(--line);background:var(--surface)}.sg-text{font:400 clamp(18px,2.2vw,20px)/1.72 var(--f-serif,Georgia,serif)}.sg-text p{margin:0 0 1em}.sg-text:focus{outline:none}.sg-ch{display:grid;gap:8px;margin-top:18px}.sg-c{display:flex;gap:10px;text-align:left;padding:13px 15px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:inherit;font:500 16px/1.35 var(--f-body);cursor:pointer}.sg-c:hover,.sg-c:focus-visible{border-color:var(--accent)}.sg-c kbd{font:600 12px var(--f-mono,monospace);opacity:.6;padding-top:3px}.sg-c small{margin-left:auto;opacity:.6;white-space:nowrap;padding-top:2px}.sg-end{margin-top:18px;padding:18px;border-radius:14px;border:1px solid var(--accent);background:var(--accent-soft,var(--surface))}.sg-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;margin-top:10px}.sg-e{padding:9px 11px;border:1px solid var(--line);border-radius:10px;font-size:13px;background:var(--surface)}.sg-e small{display:block;opacity:.65}</style>`;
async function render3(view, _n, params = []) {
  setCrumbs2([["Story games", "story"]]);
  if (params[0] && GAMES.includes(params[0])) return play(view, params[0]);
  const saves = await allSaves();
  view.innerHTML = `${CSS}<div class="page-head"><div><p class="eyebrow">Kitsune Originals</p><h1 class="h1">Story games</h1><p class="muted" style="margin:6px 0 0">Stories where you decide what happens. Every ending is worth finding.</p></div></div><div id="sg-l" style="display:grid;gap:12px;margin-top:16px;max-width:44rem"><p class="muted">Loading\u2026</p></div><p style="max-width:44rem;margin-top:14px"><a class="btn" href="#vn">Play every story as a visual novel</a></p>`;
  try {
    const list = await Promise.all(GAMES.map(load));
    $2("#sg-l", view).innerHTML = list.map((g) => {
      const s = saves[g.id], e = allEndings(g), got = Object.keys(s?.endings || {}).length, pct = Math.round((s?.seen?.length || 0) / Object.keys(g.nodes).length * 100);
      return `<a class="sg-card" href="#story/${esc3(g.id)}"><small class="muted">${esc3(g.byline)} \xB7 about ${g.minutes} minutes a playthrough</small><h2 class="h2" style="margin:4px 0 6px">${esc3(g.title)}</h2><p style="margin:0 0 12px">${esc3(g.blurb)}</p><div class="sg-bar" aria-hidden="true"><i style="width:${pct}%"></i></div><small class="muted">${got} of ${e.length} endings found \xB7 ${pct}% of scenes seen${s && !g.nodes[s.node]?.end && s.hist?.length ? " \xB7 game in progress" : ""}</small></a>`;
    }).join("");
  } catch (e) {
    $2("#sg-l", view).innerHTML = `<p class="muted">${esc3(e.message)}</p>`;
  }
}
async function play(view, id) {
  view.innerHTML = `${CSS}<div class="sg-wrap"><p class="muted">Opening the story\u2026</p></div>`;
  let g;
  try {
    g = await load(id);
  } catch (e) {
    view.innerHTML = `<p class="muted">${esc3(e.message)}</p>`;
    return;
  }
  setCrumbs2([["Story games", "story"], [g.title, "story/" + id]]);
  let s = (await allSaves())[id] || blank(g);
  if (!g.nodes[s.node]) s = { ...blank(g), endings: s.endings || {} };
  const box = view.querySelector(".sg-wrap");
  const stopVoice = () => {
    try {
      speechSynthesis.cancel();
    } catch {
    }
  };
  const say = () => {
    const n = g.nodes[s.node];
    try {
      if (speechSynthesis.speaking) return stopVoice();
      const u = new SpeechSynthesisUtterance(n.text.join(" ") + (n.choices ? " Your choices: " + n.choices.filter((c) => open(c, s.flags)).map((c) => c.t).join(". ") : ""));
      speechSynthesis.speak(u);
    } catch {
      toast3("Read aloud isn't available here.");
    }
  };
  const gallery = () => `<h3 class="h3" style="margin-top:18px">Endings (${Object.keys(s.endings).length} of ${allEndings(g).length})</h3><div class="sg-gal">${allEndings(g).map((e) => s.endings[e.id] ? `<div class="sg-e"><b>${esc3(e.title)}</b><small>${esc3(e.kind)}</small></div>` : `<div class="sg-e" style="opacity:.55"><b>???</b><small>Not found yet</small></div>`).join("")}</div>`;
  const draw = (focus) => {
    const n = g.nodes[s.node], here = (n.choices || []).map((c, i) => ({ c, i })).filter((x) => open(x.c, s.flags)), inv = s.flags.filter((f) => g.items[f]);
    const route = n.end ? [...s.hist.map((h) => h.pick).filter(Boolean)] : [];
    box.innerHTML = `<div class="sg-top"><a class="btn btn-sm" href="#story">All stories</a><strong style="flex:1;text-align:center;min-width:120px">${esc3(g.title)}</strong><span style="display:flex;gap:4px"><button class="btn btn-sm" type="button" id="sg-say" aria-label="Read this scene aloud">Read aloud</button><button class="btn btn-sm" type="button" id="sg-back" ${s.hist.length ? "" : "disabled"}>Undo</button><button class="btn btn-sm" type="button" id="sg-new">Restart</button></span></div>
      <div class="sg-items" aria-label="What you're carrying">${inv.map((f) => `<span class="sg-item">${esc3(g.items[f])}</span>`).join("") || `<small class="muted">${esc3(g.emptyBag || "Carrying only the letter")}</small>`}</div>
      <article class="sg-text" id="sg-t" tabindex="-1">${n.text.map((p) => `<p>${esc3(p)}</p>`).join("")}</article>
      ${n.end ? `<div class="sg-end"><small>${esc3(n.end.kind)} \xB7 The End</small><h2 class="h2" style="margin:2px 0 8px">${esc3(n.end.title)}</h2><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-accent" type="button" id="sg-again">Play again</button><button class="btn" type="button" id="sg-undo2">Go back a choice</button></div>${route.length ? `<details style="margin-top:10px"><summary>The road you took</summary><ol style="margin:6px 0 0;padding-left:20px;font-size:14px">${route.map((r) => `<li>${esc3(r)}</li>`).join("")}</ol></details>` : ""}${gallery()}</div>` : `<div class="sg-ch">${here.map(({ c, i }, k) => `<button class="sg-c" type="button" data-i="${i}"><kbd>${k + 1}</kbd><span>${esc3(c.t)}</span>${s.taken.includes(`${s.node}>${i}`) ? "<small>tried</small>" : ""}</button>`).join("")}</div>`}`;
    if (focus) {
      $2("#sg-t", box).focus({ preventScroll: true });
      box.scrollIntoView({ block: "start" });
      window.scrollBy(0, -70);
    }
  };
  const choose = (i) => {
    const n = g.nodes[s.node], c = n.choices?.[i];
    if (!c || !open(c, s.flags)) return;
    stopVoice();
    s.hist.push({ node: s.node, flags: s.flags, pick: c.t });
    s.taken = [.../* @__PURE__ */ new Set([...s.taken, `${s.node}>${i}`])];
    s.flags = [.../* @__PURE__ */ new Set([...s.flags.filter((x) => !(c.clear || []).includes(x)), ...c.set || []])];
    s.node = c.to;
    s.seen = [.../* @__PURE__ */ new Set([...s.seen, c.to])];
    const m = g.nodes[c.to];
    if (m.end) {
      const fresh = !s.endings[m.end.id];
      s.endings[m.end.id] = Date.now();
      document.dispatchEvent(new Event("kitsune:done"));
      if (fresh) toast3(`New ending found: ${m.end.title}`);
    } else document.dispatchEvent(new Event("kitsune:turn"));
    put(id, s);
    draw(true);
  };
  const undo = () => {
    const h = s.hist.pop();
    if (!h) return;
    stopVoice();
    s.node = h.node;
    s.flags = h.flags;
    put(id, s);
    draw(true);
  };
  const restart = () => {
    stopVoice();
    s = { ...s, node: g.start, flags: [], hist: [] };
    put(id, s);
    draw(true);
  };
  box.onclick = (e) => {
    const c = e.target.closest("[data-i]");
    if (c) return choose(+c.dataset.i);
    const t = e.target.closest("button")?.id;
    if (t === "sg-back" || t === "sg-undo2") undo();
    else if (t === "sg-again") restart();
    else if (t === "sg-say") say();
    else if (t === "sg-new") {
      if (s.hist.length && !g.nodes[s.node].end && !confirm("Start this story again? The endings you've found are kept.")) return;
      restart();
    }
  };
  const keys = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || topModal() || e.target.matches?.("input,textarea,select")) return;
    if (/^[1-9]$/.test(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      box.querySelectorAll("[data-i]")[+e.key - 1]?.click();
    } else if (e.key === "u" || e.key === "U") undo();
  };
  document.addEventListener("keydown", keys, true);
  draw(false);
  put(id, s);
  return () => {
    document.removeEventListener("keydown", keys, true);
    stopVoice();
  };
}

// accounts.js
var accounts_exports = {};
__export(accounts_exports, {
  render: () => render4
});
import { $ as $3, $$ as $$2, esc as esc4, icon as icon2, toast as toast4, coverHtml, plural } from "../util.js";
import {
  SERVICES, ACCESS_LABEL, getSubs, setSubs, getKeys, setKeys, googleBooks, europeana, dpla, openLibraryShelves,
  anilistAccountShelves, kitsuAccountShelves, malAccountShelves, mangadexListShelves, shikimoriAccountShelves,
  bangumiAccountShelves, goodreadsAccountShelves, bookwyrmAccountShelves, librarythingAccountShelves, archiveAccountShelves,
  mangaupdatesListShelves, literalAccountShelves, inventaireAccountShelves, librivoxAuthorShelves, ao3AccountShelves,
  animePlanetAccountShelves, standardEbooksFeedShelves, arxivAuthorShelves, orcidAccountShelves, openalexAuthorShelves,
  semanticScholarAuthorShelves, substackAccountShelves, mediumAccountShelves, devtoAccountShelves, blueskyAccountShelves,
  mastodonAccountShelves, hnAccountShelves, pinboardAccountShelves, raindropCollectionShelves, redditFeedShelves, genericRssFeedShelves,
  webtoonSeriesShelves, tapasSeriesShelves, mangadexGroupShelves, anilistFavoritesShelves, gutenbergAuthorShelves,
  royalRoadFictionShelves, scribbleHubSeriesShelves, ao3BookmarksShelves, applePodcastsShelves, pubmedAuthorShelves,
  europePmcAuthorShelves, crossrefAuthorShelves, zenodoRecordsShelves, githubStarredShelves, lobstersUserShelves,
  hashnodeBlogShelves, ghostBlogShelves, youtubeChannelShelves,
  anilistAnimeShelves, anilistStaffShelves, kitsuAnimeShelves, malAnimeShelves, mangadexAuthorShelves,
  xkcdRecentShelves, pepperCarrotFeedShelves, openLibraryAuthorShelves, poetryAuthorShelves,
  wikisourceAuthorShelves, wikipediaUserShelves, archiveCreatorShelves, locCreatorShelves, clevelandArtistShelves,
  appleAudiobookShelves, nprBooksShelves, bbcArtsShelves, dblpAuthorShelves, halAuthorShelves, nasaMediaShelves,
  tumblrBlogShelves, wordpressSiteShelves, githubReposShelves, githubGistsShelves, gitlabUserShelves,
  stackOverflowUserShelves, npmAuthorShelves, huggingfaceUserShelves
} from "../services.js";
import { kvGet as kvGet3, kvSet as kvSet3 } from "../store.js";
import { setCrumbs as setCrumbs3 } from "../main.js";
var READABLE_CATS = [
  ["all", "All"],
  ["manga", "Manga & anime"],
  ["books", "Books & art"],
  ["audio", "Audio & news"],
  ["research", "Research"],
  ["feeds", "Blogs & feeds"],
  ["code", "Code & tech"]
];
var READABLE_ACCOUNTS = [
  { id: "anilist", cat: "manga", name: "AniList", desc: "Your public manga list (Reading, Want to read, Read, Paused, Dropped).", placeholder: "username", subKey: "anilistUser", extraLink: ["#library/tracking", "Tracking"], load: anilistAccountShelves },
  { id: "mal", cat: "manga", name: "MyAnimeList", desc: "Your public manga list directly by username (or import an XML export under Tracking).", placeholder: "username", subKey: "malUser", extraLink: ["#library/tracking", "XML"], load: malAccountShelves },
  { id: "kitsu", cat: "manga", name: "Kitsu", desc: "Your public Kitsu manga library and ratings.", placeholder: "username", subKey: "kitsuUser", load: kitsuAccountShelves },
  { id: "mangadex", cat: "manga", name: "MangaDex", desc: "Any public MDList. Paste the list link or UUID.", placeholder: "list link or UUID", subKey: "mangadexList", load: mangadexListShelves },
  { id: "mangaupdates", cat: "manga", name: "MangaUpdates", desc: "Any public Baka-Updates reading list link or numeric ID.", placeholder: "list URL or ID", subKey: "mangaupdatesList", load: mangaupdatesListShelves },
  { id: "shikimori", cat: "manga", name: "Shikimori", desc: "Your public Shikimori manga list.", placeholder: "username", subKey: "shikimoriUser", load: shikimoriAccountShelves },
  { id: "bangumi", cat: "manga", name: "Bangumi (bgm.tv)", desc: "Your public book, manga, and light-novel collection.", placeholder: "username", subKey: "bangumiUser", load: bangumiAccountShelves },
  { id: "animeplanet", cat: "manga", name: "Anime-Planet", desc: "Your public Anime-Planet manga list.", placeholder: "username", subKey: "animeplanetUser", load: animePlanetAccountShelves },
  { id: "anilistfav", cat: "manga", name: "AniList Favorites", desc: "Your favorite manga shelf from AniList.", placeholder: "username", subKey: "anilistFavUser", load: anilistFavoritesShelves },
  { id: "mangadexgrp", cat: "manga", name: "MangaDex Group", desc: "Releases by any public MangaDex scanlation group or publisher UUID.", placeholder: "group URL or UUID", subKey: "mangadexGroup", load: mangadexGroupShelves },
  { id: "webtoon", cat: "manga", name: "WEBTOON Series", desc: "Follow episodes of any WEBTOON series via its RSS feed.", placeholder: "series URL or title_no", subKey: "webtoonSeries", load: webtoonSeriesShelves },
  { id: "tapas", cat: "manga", name: "Tapas Series", desc: "Follow episodes of any Tapas comic/novel via its RSS feed.", placeholder: "series URL or ID", subKey: "tapasSeries", load: tapasSeriesShelves },

  { id: "openlibrary", cat: "books", name: "Open Library", desc: "Your public reading log (want to read, reading, read). Each book gets a Where to read button.", placeholder: "username", subKey: "olUser", load: async (user) => ({ source: "Open Library", user, url: `https://openlibrary.org/people/${encodeURIComponent(user)}`, shelves: await openLibraryShelves(user) }) },
  { id: "goodreads", cat: "books", name: "Goodreads (RSS)", desc: "Reads public Reading, Want to read & Read shelves directly via RSS. Paste your profile URL or user ID.", placeholder: "profile URL or ID", subKey: "goodreadsUser", load: goodreadsAccountShelves },
  { id: "bookwyrm", cat: "books", name: "BookWyrm", desc: "Public reading shelves on any BookWyrm fediverse instance.", placeholder: "alice@bookwyrm.social", subKey: "bookwyrmHandle", load: bookwyrmAccountShelves },
  { id: "literal", cat: "books", name: "Literal.club", desc: "Your public Literal.club reading states and shelves.", placeholder: "handle", subKey: "literalUser", load: literalAccountShelves },
  { id: "inventaire", cat: "books", name: "Inventaire.io", desc: "Your public Inventaire book inventory.", placeholder: "username", subKey: "inventaireUser", load: inventaireAccountShelves },
  { id: "librarything", cat: "books", name: "LibraryThing", desc: "Your recent public catalog feed from LibraryThing.", placeholder: "username", subKey: "librarythingUser", load: librarythingAccountShelves },
  { id: "archive", cat: "books", name: "Internet Archive", desc: "Your public Internet Archive favorites (books, texts, and audio).", placeholder: "@screenname", subKey: "archiveUser", load: archiveAccountShelves },
  { id: "librivox", cat: "books", name: "LibriVox", desc: "Free public-domain audiobooks by author name.", placeholder: "author (e.g. Austen)", subKey: "librivoxAuthor", load: librivoxAuthorShelves },
  { id: "standardebooks", cat: "books", name: "Standard Ebooks", desc: "Public new-releases or subject Atom feed (e.g. new-releases, fiction, poetry).", placeholder: "new-releases", subKey: "standardTopic", load: standardEbooksFeedShelves },
  { id: "ao3", cat: "books", name: "AO3 (Archive of Our Own)", desc: "Public works feed for any AO3 author username.", placeholder: "username", subKey: "ao3User", load: ao3AccountShelves },
  { id: "ao3bm", cat: "books", name: "AO3 Bookmarks", desc: "Public reading-list bookmarks for any AO3 username.", placeholder: "username", subKey: "ao3BookmarksUser", load: ao3BookmarksShelves },
  { id: "gutenberg", cat: "books", name: "Project Gutenberg", desc: "Free public-domain books by author name or shelf keyword.", placeholder: "author (e.g. Dickens)", subKey: "gutenbergAuthor", load: gutenbergAuthorShelves },
  { id: "royalroad", cat: "books", name: "Royal Road", desc: "Follow chapters of any Royal Road web-fiction via RSS.", placeholder: "fiction URL or ID", subKey: "royalroadId", load: royalRoadFictionShelves },
  { id: "scribblehub", cat: "books", name: "Scribble Hub", desc: "Follow chapters of any Scribble Hub web-novel via RSS.", placeholder: "series URL or ID", subKey: "scribblehubId", load: scribbleHubSeriesShelves },
  { id: "podcasts", cat: "books", name: "Apple Podcasts", desc: "Find public podcast and audiobook series feeds.", placeholder: "show name", subKey: "podcastQuery", load: applePodcastsShelves },

  { id: "arxiv", cat: "research", name: "arXiv Author", desc: "Recent preprints by researcher or author name.", placeholder: "author name", subKey: "arxivAuthor", load: arxivAuthorShelves },
  { id: "orcid", cat: "research", name: "ORCID", desc: "Public publications list from any ORCID iD.", placeholder: "0000-0002-1825-0097", subKey: "orcidId", load: orcidAccountShelves },
  { id: "openalex", cat: "research", name: "OpenAlex", desc: "Open scholarly works catalog by author name.", placeholder: "author name", subKey: "openalexAuthor", load: openalexAuthorShelves },
  { id: "semanticscholar", cat: "research", name: "Semantic Scholar", desc: "Author publications from a Semantic Scholar profile URL or ID.", placeholder: "author URL or ID", subKey: "s2Author", load: semanticScholarAuthorShelves },
  { id: "pubmed", cat: "research", name: "PubMed Author", desc: "Biomedical publications by NCBI PubMed author name.", placeholder: "e.g. Fauci A", subKey: "pubmedAuthor", load: pubmedAuthorShelves },
  { id: "europepmc", cat: "research", name: "Europe PMC", desc: "Life-sciences papers by author name.", placeholder: "author name", subKey: "europePmcAuthor", load: europePmcAuthorShelves },
  { id: "crossref", cat: "research", name: "Crossref Author", desc: "Scholarly works and DOIs by author name.", placeholder: "author name", subKey: "crossrefAuthor", load: crossrefAuthorShelves },
  { id: "zenodo", cat: "research", name: "Zenodo", desc: "Open research records by author, community, or topic.", placeholder: "query or author", subKey: "zenodoQuery", load: zenodoRecordsShelves },

  { id: "substack", cat: "feeds", name: "Substack", desc: "Public newsletter archive via RSS.", placeholder: "newsletter name", subKey: "substackPub", load: substackAccountShelves },
  { id: "medium", cat: "feeds", name: "Medium", desc: "Public writer story feed via RSS.", placeholder: "@username", subKey: "mediumUser", load: mediumAccountShelves },
  { id: "devto", cat: "feeds", name: "DEV Community", desc: "Public articles and guides by dev.to username.", placeholder: "username", subKey: "devtoUser", load: devtoAccountShelves },
  { id: "bluesky", cat: "feeds", name: "Bluesky", desc: "Public Bluesky posts and shared links by handle.", placeholder: "handle.bsky.social", subKey: "blueskyHandle", load: blueskyAccountShelves },
  { id: "mastodon", cat: "feeds", name: "Mastodon", desc: "Public Mastodon posts via RSS on any instance.", placeholder: "user@mastodon.social", subKey: "mastodonHandle", load: mastodonAccountShelves },
  { id: "hn", cat: "feeds", name: "Hacker News", desc: "Public submitted stories and links for any HN user.", placeholder: "username", subKey: "hnUser", load: hnAccountShelves },
  { id: "pinboard", cat: "feeds", name: "Pinboard", desc: "Public user bookmarks via RSS.", placeholder: "username", subKey: "pinboardUser", load: pinboardAccountShelves },
  { id: "raindrop", cat: "feeds", name: "Raindrop.io", desc: "Public bookmark collection link or numeric ID.", placeholder: "collection URL or ID", subKey: "raindropId", load: raindropCollectionShelves },
  { id: "reddit", cat: "feeds", name: "Reddit", desc: "Public subreddit (r/books, r/manga) or user (u/name) RSS feed.", placeholder: "r/books or u/name", subKey: "redditTarget", load: redditFeedShelves },
  { id: "github", cat: "feeds", name: "GitHub Stars", desc: "Public starred repositories (great for awesome reading lists).", placeholder: "username", subKey: "githubUser", load: githubStarredShelves },
  { id: "lobsters", cat: "feeds", name: "Lobsters", desc: "Public submitted stories RSS for any Lobsters user.", placeholder: "username", subKey: "lobstersUser", load: lobstersUserShelves },
  { id: "hashnode", cat: "feeds", name: "Hashnode", desc: "Public blog archive RSS from any Hashnode publication.", placeholder: "blog name or domain", subKey: "hashnodeBlog", load: hashnodeBlogShelves },
  { id: "ghost", cat: "feeds", name: "Ghost Blog", desc: "Public posts RSS from any Ghost publication domain.", placeholder: "example.com", subKey: "ghostHost", load: ghostBlogShelves },
  { id: "youtube", cat: "feeds", name: "YouTube Channel", desc: "Public Atom feed for any BookTube or essay channel ID (UC...).", placeholder: "channel URL or UC...", subKey: "youtubeChannel", load: youtubeChannelShelves },
  { id: "rss", cat: "feeds", name: "Any RSS / Atom / Podcast", desc: "Read any public blog, webcomic, newsletter, or podcast feed URL.", placeholder: "https://.../feed.xml", subKey: "rssUrl", load: genericRssFeedShelves },

  { id: "anilist_anime", cat: "manga", name: "AniList Anime", desc: "Your public AniList anime watching list and scores.", placeholder: "username", subKey: "anilistAnimeUser", load: anilistAnimeShelves },
  { id: "anilist_staff", cat: "manga", name: "AniList Creator", desc: "Manga bibliography for any mangaka or author name.", placeholder: "e.g. Naoki Urasawa", subKey: "anilistStaffName", load: anilistStaffShelves },
  { id: "kitsu_anime", cat: "manga", name: "Kitsu Anime", desc: "Your public Kitsu anime library and ratings.", placeholder: "username", subKey: "kitsuAnimeUser", load: kitsuAnimeShelves },
  { id: "mal_anime", cat: "manga", name: "MyAnimeList Anime", desc: "Your public MAL anime list directly by username.", placeholder: "username", subKey: "malAnimeUser", load: malAnimeShelves },
  { id: "mangadex_author", cat: "manga", name: "MangaDex Author", desc: "Series catalog for any manga author or artist name.", placeholder: "e.g. Tatsuki Fujimoto", subKey: "mangadexAuthorName", load: mangadexAuthorShelves },
  { id: "xkcd", cat: "manga", name: "xkcd", desc: "Latest xkcd comic strips directly from its public RSS feed.", placeholder: "latest", subKey: "xkcdFeed", load: xkcdRecentShelves },
  { id: "peppercarrot", cat: "manga", name: "Pepper&Carrot", desc: "Open-source webcomic episodes in any supported language code.", placeholder: "en, fr, jp, es...", subKey: "pepperLang", load: pepperCarrotFeedShelves },

  { id: "openlibrary_author", cat: "books", name: "Open Library Author", desc: "Works catalog for any author on Open Library.", placeholder: "author name", subKey: "olAuthor", load: openLibraryAuthorShelves },
  { id: "poetrydb", cat: "books", name: "PoetryDB", desc: "Public-domain poems by any classic poet name.", placeholder: "e.g. Emily Dickinson", subKey: "poetryAuthor", load: poetryAuthorShelves },
  { id: "wikisource_author", cat: "books", name: "Wikisource Author", desc: "Volunteer-transcribed texts matching an author or title.", placeholder: "author or title", subKey: "wikisourceQuery", load: wikisourceAuthorShelves },
  { id: "wikipedia_user", cat: "books", name: "Wikipedia Editor", desc: "Articles recently edited by a Wikipedia username.", placeholder: "username", subKey: "wikipediaUser", load: wikipediaUserShelves },
  { id: "archive_creator", cat: "books", name: "Internet Archive Creator", desc: "Digitized books and media by creator name on archive.org.", placeholder: "creator name", subKey: "archiveCreator", load: archiveCreatorShelves },
  { id: "loc_creator", cat: "books", name: "Library of Congress", desc: "Digitized historical books and collections by author or topic.", placeholder: "author or topic", subKey: "locCreator", load: locCreatorShelves },
  { id: "cleveland_artist", cat: "books", name: "Cleveland Museum (CC0)", desc: "Open-access artwork and prints by artist name or motif.", placeholder: "e.g. Hokusai", subKey: "clevelandArtist", load: clevelandArtistShelves },

  { id: "apple_audiobooks", cat: "audio", name: "Apple Books Audio", desc: "Audiobooks catalog by author or title.", placeholder: "author or title", subKey: "appleAudiobook", load: appleAudiobookShelves },
  { id: "npr_books", cat: "audio", name: "NPR Books", desc: "Latest book reviews, interviews, and literary news.", placeholder: "latest", subKey: "nprBooksFeed", load: nprBooksShelves },
  { id: "bbc_arts", cat: "audio", name: "BBC Arts & Culture", desc: "Latest arts, books, and entertainment stories from BBC.", placeholder: "latest", subKey: "bbcArtsFeed", load: bbcArtsShelves },

  { id: "dblp", cat: "research", name: "DBLP Computer Science", desc: "CS bibliography publications by author name.", placeholder: "author name", subKey: "dblpAuthor", load: dblpAuthorShelves },
  { id: "hal", cat: "research", name: "HAL Open Archive", desc: "Open scholarly publications from HAL by author name.", placeholder: "author name", subKey: "halAuthor", load: halAuthorShelves },
  { id: "nasa_media", cat: "research", name: "NASA Library", desc: "Public-domain space images and technical media by topic.", placeholder: "e.g. Apollo 11", subKey: "nasaQuery", load: nasaMediaShelves },

  { id: "tumblr", cat: "feeds", name: "Tumblr", desc: "Public Tumblr blog posts via RSS.", placeholder: "blog name", subKey: "tumblrBlog", load: tumblrBlogShelves },
  { id: "wordpress", cat: "feeds", name: "WordPress Site", desc: "Any public WordPress blog or magazine via /feed/.", placeholder: "blog.example.com", subKey: "wpSite", load: wordpressSiteShelves },

  { id: "github_repos", cat: "code", name: "GitHub Repositories", desc: "Recently updated public repos for any GitHub user.", placeholder: "username", subKey: "githubReposUser", load: githubReposShelves },
  { id: "github_gists", cat: "code", name: "GitHub Gists", desc: "Public notes, guides, and snippets from any GitHub user.", placeholder: "username", subKey: "githubGistsUser", load: githubGistsShelves },
  { id: "gitlab", cat: "code", name: "GitLab Projects", desc: "Public projects for any GitLab.com username.", placeholder: "username", subKey: "gitlabUser", load: gitlabUserShelves },
  { id: "stackoverflow", cat: "code", name: "Stack Overflow", desc: "Top-voted questions from a Stack Overflow profile URL or ID.", placeholder: "user URL or ID", subKey: "soUser", load: stackOverflowUserShelves },
  { id: "npm", cat: "code", name: "npm Packages", desc: "Published JavaScript packages by maintainer username.", placeholder: "username", subKey: "npmUser", load: npmAuthorShelves },
  { id: "huggingface", cat: "code", name: "Hugging Face", desc: "Public models published by a Hugging Face user or org.", placeholder: "username or org", subKey: "hfUser", load: huggingfaceUserShelves }
];
var KEYS = [
  { id: "google", name: "Google Books", help: "Raises Google's small shared quota. Free: create a project in Google Cloud Console, enable the Books API, and make an API key.", url: "https://console.cloud.google.com/apis/library/books.googleapis.com", test: () => googleBooks("frankenstein", { max: 1 }) },
  { id: "europeana", name: "Europeana", help: "Optional. Kitsune uses Europeana's public demo key otherwise. Your own free key gives higher limits.", url: "https://pro.europeana.eu/page/get-api", test: () => europeana("hokusai") },
  { id: "dpla", name: "Digital Public Library of America", help: "Turns on DPLA results in Where to read. Free key, sent to you by email.", url: "https://pro.dp.la/developers/api-codex", test: () => dpla("frankenstein").then((r) => {
    if (!r) throw new Error("Add a key first.");
    return r;
  }) }
];
function renderShelfRails(acct) {
  const entries = Object.entries(acct?.shelves || {}).filter(([, books]) => books && books.length);
  const total = entries.reduce((sum, [, books]) => sum + books.length, 0);
  if (!entries.length) return `<p class="hint" style="margin:6px 0 12px">No public titles found on ${esc4(acct.source)} for ${esc4(acct.user)}.</p>`;
  return `<div class="ac-shelves" style="margin:4px 0 14px">${entries.map(([label, books]) => `
    <h4 class="eyebrow" style="margin:14px 0 8px">${esc4(label)} \xB7 ${books.length}</h4>
    <div class="rail">${books.slice(0, 60).map((b) => {
    const q = ((b.title || "") + " " + (b.author || "")).trim();
    const meta = [b.author, b.progress ? `ch. ${b.progress}` : "", b.rating ? `\u2605${b.rating}` : ""].filter(Boolean).join(" \xB7 ");
    return `<a class="card" href="#find/${encodeURIComponent(q)}">${coverHtml(b.cover || null, b.title || "Untitled")}<span class="card-t">${esc4(b.title || "Untitled")}</span><span class="card-m">${esc4(meta)}</span></a>`;
  }).join("")}</div>`).join("")}
    <p class="hint">Imported ${plural(total, "title")} from ${esc4(acct.source)} (${acct.url ? `<a class="link-btn" href="${esc4(acct.url)}" target="_blank" rel="noopener">${esc4(acct.user)}</a>` : esc4(acct.user)}). Tap a title to find where to read it.</p></div>`;
}
async function render4(view) {
  setCrumbs3([["Link & import", "link"], ["Accounts & keys", ""]]);
  const subs = await getSubs(), keys = await getKeys();
  const ol = await kvGet3("olShelves", null);
  const acctShelves = { ...(await kvGet3("acctShelves", {}) || {}) };
  if (ol && !acctShelves.openlibrary) acctShelves.openlibrary = { source: "Open Library", user: ol.user, url: `https://openlibrary.org/people/${encodeURIComponent(ol.user)}`, shelves: ol.shelves, fetched: ol.fetched };
  const csvShelves = await kvGet3("csvShelves", null);
  const has = new Set(subs.services);
  const connectedCount = READABLE_ACCOUNTS.filter((a) => acctShelves[a.id]).length;
  const group = (kind, title) => `<div style="margin-bottom:16px"><h4 class="eyebrow" style="margin-bottom:10px">${title}</h4><div class="chips">${SERVICES.filter((s) => s.kind === kind).map((s) => `<button class="chip" type="button" data-svc="${s.id}" aria-pressed="${has.has(s.id)}">${has.has(s.id) ? icon2("check") : ""}${esc4(s.name)} <span class="n">${ACCESS_LABEL[s.access]}</span></button>`).join("")}</div></div>`;
  view.innerHTML = `
    <div class="page-head"><div><p class="eyebrow">Bring your own</p><h1 class="h1">Accounts &amp; keys</h1>
      <p class="lede">Tell Kitsune which services you use. Where to read then searches them for you, and puts your subscriptions first. Everything here stays on this device.</p></div></div>

    <div class="panel"><h3 class="h3">Subscriptions, apps and stores you use</h3>
      <p class="muted" style="margin:0 0 14px;font-size:13px">These services don't let other apps sign in or read your account, so Kitsune links straight into each one's search instead. You stay signed in on their site.</p>
      ${group("manga", "Manga & webcomics")}${group("books", "Books & libraries")}${group("audio", "Audiobooks")}
      <div class="setting" style="border-top:1px solid var(--line);margin-top:6px"><div><strong>Your library in Libby</strong><p>The short code from your library's Libby link, like <code>nypl</code> in libbyapp.com/library/<strong>nypl</strong>.</p></div>
        <div style="display:flex;gap:6px"><input class="field" id="ac-libby" value="${esc4(subs.libby)}" placeholder="nypl" style="width:140px"><button class="btn" type="button" id="ac-libby-save">Save</button></div></div>
    </div>

    <div class="panel"><h3 class="h3">Accounts Kitsune can read <span class="muted" style="font-size:13px;font-weight:400">${READABLE_ACCOUNTS.length + 1} services${connectedCount ? ` \xB7 ${connectedCount} connected` : ""}</span></h3>
      <p class="muted" style="margin:0 0 12px;font-size:13px">Import public shelves, reading lists, publications, and feeds directly from any of these services. No passwords or API keys required \u2014 everything is saved locally in your browser.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:14px">
        <div class="chips" id="ac-cat-chips">${READABLE_CATS.map(([k, l]) => `<button class="chip" type="button" data-ac-cat="${k}" aria-pressed="${k === "all"}">${l}${k === "all" ? ` <span class="n">${READABLE_ACCOUNTS.length}</span>` : ` <span class="n">${READABLE_ACCOUNTS.filter((a) => a.cat === k).length}</span>`}</button>`).join("")}</div>
        <input class="field" id="ac-filter" type="search" placeholder="Filter accounts\u2026" style="width:190px;margin-left:auto">
      </div>
      <div id="ac-list">
      ${READABLE_ACCOUNTS.map((a) => {
    const saved = acctShelves[a.id];
    const val = subs[a.subKey] || saved?.user || "";
    const count = saved ? Object.values(saved.shelves || {}).flat().length : 0;
    return `<div class="ac-row" data-ac-item="${a.id}" data-cat="${a.cat}" data-search="${esc4((a.name + " " + a.desc).toLowerCase())}"><div class="setting"><div><strong>${esc4(a.name)}${saved ? ` <span class="n" style="font-weight:400;font-size:12px;color:var(--muted)">\xB7 ${plural(count, "title")}</span>` : ""}</strong><p>${esc4(a.desc)}</p></div>
        <form style="display:flex;gap:6px;flex-wrap:wrap;align-items:center" data-ac-form="${a.id}">
          <input class="field" name="handle" value="${esc4(val)}" placeholder="${esc4(a.placeholder)}" style="width:175px">
          <button class="btn btn-accent" type="submit">${saved ? "Refresh" : "Import"}</button>
          ${saved ? `<button class="btn" type="button" data-ac-clear="${a.id}">Remove</button>` : ""}
          ${a.extraLink ? `<a class="btn" href="${a.extraLink[0]}">${a.extraLink[1]}</a>` : ""}
        </form></div>
      ${saved ? renderShelfRails(saved) : ""}</div>`;
  }).join("")}
      </div>
      <div class="setting"><div><strong>Komga, Kavita, Calibre-Web (OPDS)</strong><p>Stream directly from your own comic or ebook server.</p></div><a class="btn" href="#link">Connect</a></div>
    </div>

    <div class="panel"><h3 class="h3">Goodreads &amp; StoryGraph CSV export</h3>
      <p class="muted" style="margin:0 0 12px;font-size:13px">Prefer a full offline backup (or private shelves)? Goodreads: My Books \u2192 Import and export \u2192 Export library. StoryGraph: Manage account \u2192 Export StoryGraph library. Then choose the CSV file here.</p>
      <label class="btn" style="position:relative">${icon2("upload")}Import a Goodreads or StoryGraph CSV<input type="file" id="ac-csv" accept=".csv,text/csv" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label>
      ${csvShelves ? `<div>${Object.entries(csvShelves.shelves).map(([label, books]) => books.length ? `<h4 class="eyebrow" style="margin:18px 0 10px">${esc4(label)} \xB7 ${books.length}</h4>
        <div class="rail">${books.slice(0, 60).map((b) => `<a class="card" href="#find/${encodeURIComponent((b.title + " " + b.author).trim())}">${coverHtml(b.isbn ? `https://covers.openlibrary.org/b/isbn/${b.isbn}-M.jpg?default=false` : null, b.title)}<span class="card-t">${esc4(b.title)}</span><span class="card-m">${esc4(b.author)}${b.rating ? ` \xB7 \u2605${b.rating}` : ""}</span></a>`).join("")}</div>` : "").join("")}
        <p class="hint">Imported from ${esc4(csvShelves.source)} \xB7 ${plural(Object.values(csvShelves.shelves).flat().length, "book")}. Tap a book to find where to read it.</p></div>` : ""}
    </div>

    <div class="panel"><h3 class="h3">API keys (optional)</h3>
      <p class="muted" style="margin:0 0 6px;font-size:13px">Keys are stored only on this device and sent straight from your browser to that service, never to Kitsune's server. Leave them empty to use the free defaults.</p>
      ${KEYS.map((k) => `<div class="setting"><div><strong>${k.name}</strong><p>${k.help} <a class="link-btn" href="${k.url}" target="_blank" rel="noopener">Get a key \u2197</a></p><p class="status" id="kt-${k.id}" style="margin:4px 0 0"></p></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap"><input class="field" type="password" autocomplete="off" spellcheck="false" data-key="${k.id}" value="${esc4(keys[k.id])}" placeholder="${k.id === "europeana" ? "Using demo key" : "Not set"}" style="width:220px"><button class="btn" type="button" data-test="${k.id}">Test</button></div></div>`).join("")}
      <div style="margin-top:10px"><button class="btn btn-accent" type="button" id="ac-keys-save">${icon2("check")}Save keys</button></div>
    </div>`;
  let activeCat = "all";
  const applyAcFilter = () => {
    const q = ($3("#ac-filter", view)?.value || "").trim().toLowerCase();
    $$2("[data-ac-item]", view).forEach((el) => {
      const catOk = activeCat === "all" || el.dataset.cat === activeCat;
      const qOk = !q || (el.dataset.search || "").includes(q);
      el.hidden = !(catOk && qOk);
    });
  };
  $3("#ac-filter", view)?.addEventListener("input", applyAcFilter);
  view.addEventListener("click", async (e) => {
    const catBtn = e.target.closest("[data-ac-cat]");
    if (catBtn) {
      activeCat = catBtn.dataset.acCat;
      $$2("[data-ac-cat]", view).forEach((b) => b.setAttribute("aria-pressed", String(b === catBtn)));
      return applyAcFilter();
    }
    const clr = e.target.closest("[data-ac-clear]");
    if (clr) {
      const id = clr.dataset.acClear;
      const cur = { ...(await kvGet3("acctShelves", {}) || {}) };
      delete cur[id];
      await kvSet3("acctShelves", cur);
      if (id === "openlibrary") await kvSet3("olShelves", null);
      toast4("Account shelves removed.");
      return render4(view);
    }
    const c = e.target.closest("[data-svc]");
    if (c) {
      const s = await getSubs();
      const set = new Set(s.services);
      set.has(c.dataset.svc) ? set.delete(c.dataset.svc) : set.add(c.dataset.svc);
      s.services = [...set];
      await setSubs(s);
      if (c.dataset.svc === "libby" && set.has("libby") && !s.libby) toast4("Add your library's Libby code below so searches open in your library.");
      return render4(view);
    }
    const t = e.target.closest("[data-test]");
    if (t) {
      const k = KEYS.find((x) => x.id === t.dataset.test), st = $3("#kt-" + k.id, view);
      await saveKeys(view, true);
      st.className = "status";
      st.textContent = "Testing\u2026";
      try {
        await k.test();
        st.textContent = "Works.";
      } catch (err) {
        st.className = "status err";
        st.textContent = err.message;
      }
    }
  });
  $3("#ac-libby-save", view).onclick = async () => {
    const s = await getSubs();
    s.libby = $3("#ac-libby", view).value.trim().replace(/^.*libbyapp\.com\/library\//, "").replace(/\/.*$/, "");
    if (s.libby && !s.services.includes("libby")) s.services.push("libby");
    await setSubs(s);
    toast4("Libby library saved.");
    render4(view);
  };
  $3("#ac-keys-save", view).onclick = () => saveKeys(view);
  $3("#ac-csv", view).onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const r = parseShelfCsv(await f.text());
      kvSet3("csvShelves", r);
      toast4(`Imported ${plural(Object.values(r.shelves).flat().length, "book")} from ${r.source}.`);
      render4(view);
    } catch (err) {
      toast4(err.message, { ms: 6e3 });
    }
  };
  $$2("[data-ac-form]", view).forEach((form) => {
    form.onsubmit = async (e) => {
      e.preventDefault();
      const id = form.dataset.acForm;
      const acct = READABLE_ACCOUNTS.find((x) => x.id === id);
      const handle = form.elements.handle.value.trim();
      if (!acct || !handle) return;
      toast4(`Reading your ${acct.name} lists\u2026`);
      try {
        const res = await acct.load(handle);
        const s = await getSubs();
        s[acct.subKey] = handle;
        await setSubs(s);
        const cur = { ...(await kvGet3("acctShelves", {}) || {}) };
        cur[id] = { ...res, fetched: Math.floor(Date.now() / 1e3) };
        await kvSet3("acctShelves", cur);
        if (id === "openlibrary") await kvSet3("olShelves", { user: handle, shelves: res.shelves, fetched: cur[id].fetched });
        const total = Object.values(res.shelves || {}).flat().length;
        toast4(`Imported ${plural(total, "title")} from ${acct.name}.`);
        render4(view);
      } catch (err) {
        toast4(err.message, { ms: 6e3 });
      }
    };
  });
}
function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((x) => x.trim()));
}
function parseShelfCsv(text) {
  const rows = parseCsv(text.replace(/^﻿/, ""));
  const head = rows.shift()?.map((h) => h.trim().toLowerCase()) || [];
  const col = (...names) => names.map((n) => head.indexOf(n)).find((i) => i >= 0) ?? -1;
  const goodreads = head.includes("exclusive shelf");
  const storygraph = head.includes("read status");
  if (!goodreads && !storygraph) throw new Error("That doesn't look like a Goodreads or StoryGraph export.");
  const ti = col("title"), au = col("author", "authors"), isbn = col("isbn13", "isbn", "isbn/uid"), rt = col("my rating", "star rating"), sh = col("exclusive shelf", "read status");
  const LABEL = { "to-read": "Want to read", "currently-reading": "Reading", read: "Read", "did-not-finish": "Didn't finish", paused: "Paused" };
  const shelves = {};
  for (const r of rows) {
    const title = (r[ti] || "").replace(/\s*\([^)]*#\d+\)\s*$/, "").trim();
    if (!title) continue;
    const shelf = LABEL[(r[sh] || "").trim().toLowerCase()] || (r[sh] || "Other").trim();
    (shelves[shelf] ||= []).push({ title, author: (r[au] || "").split(",")[0].trim(), isbn: (r[isbn] || "").replace(/[^0-9X]/gi, "") || null, rating: Number(r[rt]) || 0 });
  }
  return { source: goodreads ? "Goodreads" : "StoryGraph", shelves, fetched: Math.floor(Date.now() / 1e3) };
}
async function saveKeys(view, silent = false) {
  const k = await getKeys();
  $$2("[data-key]", view).forEach((i) => k[i.dataset.key] = i.value.trim());
  await setKeys(k);
  if (!silent) toast4("Keys saved on this device.");
}

// own.js
var own_exports = {};
__export(own_exports, {
  lookupIsbn: () => lookupIsbn,
  parseClippings: () => parseClippings,
  parseLibby: () => parseLibby,
  render: () => render5
});
import { $ as $4, $$ as $$3, esc as esc5, icon as icon3, toast as toast5, plural as plural2, coverHtml as coverHtml2 } from "../util.js";
import { lib, getItem, saveItem, saveItems, getMarks, setMarks } from "../store.js";
import { setCrumbs as setCrumbs4 } from "../main.js";
var FORMATS = { physical: "Physical copy", kindle: "Kindle", kobo: "Kobo", apple: "Apple Books", play: "Google Play Books", comixology: "Comixology", viz: "VIZ app", bookwalker: "BookWalker", other: "Somewhere else" };
var MANGA_PUBLISHERS = /viz|kodansha|yen press|seven seas|dark horse|tokyopop|square enix|vertical|one peace|denpa|j-novel|ghost ship|airship|udon|shueisha|shogakukan|kadokawa|digital manga/i;
var now = () => Math.floor(Date.now() / 1e3);
async function render5(view, _name, params) {
  const tab2 = params[0] || "scan";
  setCrumbs4([["Link & import", "link"], [{ scan: "Scan your shelf", kindle: "Kindle highlights", libby: "Libby history" }[tab2] || "Your shelf", ""]]);
  view.innerHTML = `
    <div class="page-head"><div><p class="eyebrow">Things you own</p><h1 class="h1">Your shelf, everywhere</h1>
      <p class="lede">Catalog the physical books and manga on your shelves, and bring in what you read on Kindle and Libby. Nothing is uploaded; it all stays in this browser.</p></div></div>
    <div class="tabs" role="tablist">${[["scan", "Scan your shelf", "zoom"], ["kindle", "Kindle highlights", "highlight"], ["libby", "Libby history", "clock"]].map(([k, l, ic]) => `<button role="tab" type="button" data-otab="${k}" aria-selected="${tab2 === k}">${icon3(ic)}${l}</button>`).join("")}</div>
    <div id="own-body"></div>`;
  $$3("[data-otab]", view).forEach((b) => b.onclick = () => location.hash = "own/" + b.dataset.otab);
  const body = $4("#own-body", view);
  if (tab2 === "kindle") return kindle(body);
  if (tab2 === "libby") return libby(body);
  return scan(body);
}
function isbnOk(s) {
  s = String(s).replace(/[^0-9X]/gi, "").toUpperCase();
  if (s.length === 13 && /^\d+$/.test(s)) return [...s].reduce((a, d, i) => a + Number(d) * (i % 2 ? 3 : 1), 0) % 10 === 0 ? s : null;
  if (s.length === 10) return [...s].reduce((a, d, i) => a + (d === "X" ? 10 : Number(d)) * (10 - i), 0) % 11 === 0 ? s : null;
  return null;
}
async function lookupIsbn(isbn) {
  const r = await fetch(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`, { signal: AbortSignal.timeout(15e3) });
  const b = (await r.json())[`ISBN:${isbn}`];
  if (b) return {
    title: b.title + (b.subtitle && /vol|volume|\d/i.test(b.subtitle) ? ": " + b.subtitle : ""),
    author: (b.authors || []).map((a) => a.name).join(", "),
    publisher: b.publishers?.[0]?.name || "",
    year: (b.publish_date || "").match(/\d{4}/)?.[0] || "",
    pages: b.number_of_pages || 0,
    cover: b.cover?.medium || b.cover?.large || null,
    subjects: (b.subjects || []).map((x) => x.name).slice(0, 12),
    url: b.url
  };
  const g = await fetch(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`, { signal: AbortSignal.timeout(15e3) }).then((x) => x.json()).catch(() => null);
  const v = g?.items?.[0]?.volumeInfo;
  if (v) return {
    title: v.title + (v.subtitle ? ": " + v.subtitle : ""),
    author: (v.authors || []).join(", "),
    publisher: v.publisher || "",
    year: (v.publishedDate || "").slice(0, 4),
    pages: v.pageCount || 0,
    cover: v.imageLinks?.thumbnail?.replace("http:", "https:") || null,
    subjects: v.categories || [],
    url: v.infoLink
  };
  return null;
}
function toItem(isbn, b, format) {
  const isManga = MANGA_PUBLISHERS.test(b.publisher) || b.subjects.some((s) => /manga|comic|graphic novel/i.test(s));
  const vol = b.title.match(/(?:vol(?:ume)?\.?|#)\s*(\d+)/i)?.[1] || b.title.match(/,\s*(\d+)\s*$/)?.[1];
  const series = vol ? b.title.replace(/[,:]?\s*(?:vol(?:ume)?\.?|#)?\s*\d+\s*$/i, "").replace(/[,:]\s*(?:vol(?:ume)?\.?|#)\s*\d+.*$/i, "").trim() : "";
  return {
    id: "isbn-" + isbn,
    type: isManga ? "manga" : "book",
    title: b.title,
    series: series || (isManga ? b.title : ""),
    volume: vol ? Number(vol) : void 0,
    author: b.author,
    cover: b.cover || `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false`,
    year: b.year,
    pages: isManga ? 0 : b.pages,
    source: { kind: "shelf", format, isbn, publisher: b.publisher, url: b.url },
    origin: FORMATS[format],
    tags: ["owned", FORMATS[format].toLowerCase()],
    description: [b.publisher, b.year, b.pages ? b.pages + " pages" : ""].filter(Boolean).join(" \xB7 "),
    status: "unread",
    rating: 0,
    added: now()
  };
}
function scan(body) {
  const canDetect = "BarcodeDetector" in window;
  body.innerHTML = `
    <div class="own-grid">
      <div class="panel">
        <h3 class="h3">Add by barcode</h3>
        <p class="muted" style="margin:0 0 12px;font-size:13.5px">Point your camera at the barcode on the back of a book or manga volume. Each one is looked up and added to your library as something you own.</p>
        ${canDetect ? `<div class="own-cam" id="ow-cam" hidden><video id="ow-video" playsinline muted></video><div class="own-aim"></div></div>
          <div class="linkgrid" style="margin:10px 0"><button class="btn btn-accent" type="button" id="ow-start">${icon3("zoom")}Start camera</button>
          <label class="btn" style="cursor:pointer">${icon3("upload")}Photo of a barcode<input type="file" accept="image/*" id="ow-photo" hidden></label></div>` : `<p class="status">This browser can't read barcodes from the camera (Chrome and Edge on Android, Mac and Windows can). Type or paste ISBNs instead.</p>`}
        <label class="lbl" for="ow-isbn" style="margin-top:8px">Or type ISBNs, one per line</label>
        <textarea class="field" id="ow-isbn" rows="3" placeholder="9781421506630"></textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px">
          <label class="lbl" for="ow-format" style="margin:0">Where it lives</label>
          <select class="field" id="ow-format" style="width:auto">${Object.entries(FORMATS).map(([k, v]) => `<option value="${k}">${esc5(v)}</option>`).join("")}</select>
          <button class="btn btn-accent" type="button" id="ow-add">${icon3("plus")}Add</button></div>
        <p class="status" id="ow-s"></p>
      </div>
      <div><div class="section-head"><h3 class="h3">Added this session</h3><span class="muted" id="ow-n" style="font-size:13px"></span></div><div class="list" id="ow-out"></div>
        <p class="muted" style="font-size:13px;margin-top:14px">Owned copies show in your library with a \u201C${esc5(FORMATS.physical)}\u201D tag. Manga volumes group into their series automatically.</p></div>
    </div>`;
  const out = $4("#ow-out", body), st = $4("#ow-s", body);
  let added = 0;
  const seen = /* @__PURE__ */ new Set();
  const addIsbn = async (raw) => {
    const isbn = isbnOk(raw);
    if (!isbn) {
      st.className = "status err";
      st.textContent = `\u201C${raw}\u201D isn't a valid ISBN.`;
      return;
    }
    if (seen.has(isbn)) return;
    seen.add(isbn);
    const format = $4("#ow-format", body).value;
    if (getItem("isbn-" + isbn)) {
      st.className = "status";
      st.textContent = "Already in your library.";
      return;
    }
    st.className = "status";
    st.textContent = `Looking up ${isbn}\u2026`;
    try {
      const b = await lookupIsbn(isbn);
      if (!b) {
        st.className = "status err";
        st.textContent = `No book found for ${isbn}. You can add it by hand from Library \u2192 Add.`;
        seen.delete(isbn);
        return;
      }
      const item = await saveItem(toItem(isbn, b, format));
      added++;
      $4("#ow-n", body).textContent = plural2(added, "item");
      out.insertAdjacentHTML("afterbegin", `<a class="row" href="#item/${esc5(item.id)}">${coverHtml2(item.cover, item.title)}<div class="row-main"><strong>${esc5(item.title)}</strong><span class="sub">${esc5([item.author, item.type === "manga" ? "Manga" : "Book", FORMATS[format]].filter(Boolean).join(" \xB7 "))}</span></div></a>`);
      st.textContent = `Added \u201C${item.title}\u201D.`;
      navigator.vibrate?.(60);
    } catch (e) {
      st.className = "status err";
      st.textContent = "Lookup failed: " + e.message;
      seen.delete(isbn);
    }
  };
  $4("#ow-add", body).onclick = async () => {
    for (const line of $4("#ow-isbn", body).value.split(/[\s,;]+/).filter(Boolean)) await addIsbn(line);
    $4("#ow-isbn", body).value = "";
  };
  if (!canDetect) return;
  const detector = new BarcodeDetector({ formats: ["ean_13", "upc_a"] });
  let stream = null, timer = null;
  const stop = () => {
    clearInterval(timer);
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    $4("#ow-cam", body).hidden = true;
    $4("#ow-start", body).innerHTML = `${icon3("zoom")}Start camera`;
  };
  $4("#ow-start", body).onclick = async () => {
    if (stream) return stop();
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      const v = $4("#ow-video", body);
      v.srcObject = stream;
      await v.play();
      $4("#ow-cam", body).hidden = false;
      $4("#ow-start", body).innerHTML = `${icon3("x")}Stop camera`;
      timer = setInterval(async () => {
        try {
          for (const c of await detector.detect(v)) if (/^(97[89])?\d{9}[\dX]$/.test(c.rawValue)) addIsbn(c.rawValue);
        } catch {
        }
      }, 400);
    } catch (e) {
      st.className = "status err";
      st.textContent = "Couldn't open the camera: " + e.message;
    }
  };
  $4("#ow-photo", body).onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const codes = await detector.detect(await createImageBitmap(f));
      if (!codes.length) throw new Error("No barcode found in that photo.");
      for (const c of codes) await addIsbn(c.rawValue);
    } catch (err) {
      st.className = "status err";
      st.textContent = err.message;
    }
  };
  window.addEventListener("hashchange", stop, { once: true });
}
function parseClippings(text) {
  const out = [];
  for (const block of text.replace(/\r/g, "").replace(/^﻿/, "").split(/^={5,}\s*$/m)) {
    const lines = block.split("\n").map((l) => l.trim());
    while (lines.length && !lines[0]) lines.shift();
    if (lines.length < 2) continue;
    const head = lines[0].replace(/^﻿/, "");
    const m = head.match(/^(.*)\(([^()]*)\)\s*$/);
    const title = (m ? m[1] : head).trim(), author = m ? m[2].trim() : "";
    const meta = lines[1];
    const kind = /note/i.test(meta) ? "note" : /bookmark/i.test(meta) ? "bookmark" : "highlight";
    const loc = meta.match(/(?:location|loc\.?|位置)\s*(\d+)(?:-(\d+))?/i);
    const page = meta.match(/page\s*(\d+)/i)?.[1];
    const date = meta.split("|").pop().replace(/^\s*added on\s*/i, "").trim();
    const content = lines.slice(2).join("\n").trim();
    out.push({ title, author, kind, loc: loc ? Number(loc[1]) : null, locEnd: loc?.[2] ? Number(loc[2]) : null, page: page ? Number(page) : null, date, text: content });
  }
  return out;
}
function kindle(body) {
  body.innerHTML = `<div class="own-grid"><div class="panel"><h3 class="h3">Import Kindle highlights</h3>
      <p class="muted" style="margin:0 0 12px;font-size:13.5px">Plug your Kindle into a computer, open its <code>documents</code> folder and choose <code>My Clippings.txt</code>. Your highlights and notes appear in Notebook, and each book is added to your library as owned on Kindle.</p>
      <label class="drop">${icon3("upload")}<input type="file" id="kc-file" accept=".txt,text/plain"><strong>Choose My Clippings.txt</strong><span>Highlights, notes and bookmarks from every book on the device.</span></label>
      <p class="status" id="kc-s"></p></div>
    <div id="kc-out"></div></div>`;
  $4("#kc-file", body).onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const st = $4("#kc-s", body);
    try {
      const clips = parseClippings(await f.text());
      if (!clips.length) throw new Error("No clippings found. Is this the My Clippings.txt file from a Kindle?");
      const books = /* @__PURE__ */ new Map();
      for (const c of clips) {
        const k = c.title.toLowerCase();
        if (!books.has(k)) books.set(k, { title: c.title, author: c.author, clips: [] });
        books.get(k).clips.push(c);
      }
      let hlCount = 0;
      const rows = [];
      for (const b of books.values()) {
        const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
        let item = lib.items.find((i) => norm(i.title) === norm(b.title));
        if (!item) item = await saveItem({
          id: "kindle-" + norm(b.title).replace(/ /g, "-").slice(0, 80),
          type: "book",
          title: b.title,
          author: b.author,
          source: { kind: "shelf", format: "kindle" },
          origin: "Kindle",
          tags: ["owned", "kindle"],
          status: "reading",
          rating: 0,
          added: now()
        });
        const marks = await getMarks("highlights", item.id);
        const have = new Set(marks.map((h) => h.text));
        const hls = b.clips.filter((c) => c.kind === "highlight" && c.text && !have.has(c.text));
        const notes = b.clips.filter((c) => c.kind === "note" && c.text);
        for (const h of hls) {
          const note = notes.find((n) => n.loc != null && (n.loc === h.locEnd || n.loc === h.loc));
          marks.push({ p: -1, text: h.text, color: "yellow", note: note?.text || "", loc: h.loc, page: h.page, created: Date.parse(h.date) / 1e3 || now(), from: "kindle" });
        }
        for (const n of notes.filter((n2) => !hls.some((h) => n2.loc === h.locEnd || n2.loc === h.loc))) if (!have.has(n.text)) marks.push({ p: -1, text: n.text, color: "blue", note: "", loc: n.loc, created: Date.parse(n.date) / 1e3 || now(), from: "kindle" });
        await setMarks("highlights", item.id, marks);
        hlCount += hls.length;
        rows.push({ item, n: hls.length + notes.length });
      }
      st.className = "status";
      st.textContent = `Imported ${plural2(hlCount, "highlight")} from ${plural2(books.size, "book")}.`;
      $4("#kc-out", body).innerHTML = `<div class="section-head"><h3 class="h3">Books</h3><a class="link-btn" href="#notebook">Open Notebook ${icon3("next")}</a></div><div class="list">${rows.sort((a, b) => b.n - a.n).map((r) => `<a class="row" href="#item/${esc5(r.item.id)}"><div class="row-main"><strong>${esc5(r.item.title)}</strong><span class="sub">${esc5(r.item.author || "")} \xB7 ${plural2(r.n, "clipping")}</span></div></a>`).join("")}</div>`;
    } catch (err) {
      st.className = "status err";
      st.textContent = err.message;
    }
  };
}
function parseCsv2(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (ch !== "\r") cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}
function parseLibby(text) {
  const t = text.trim();
  if (t.startsWith("{") || t.startsWith("[")) {
    let j;
    try { j = JSON.parse(t); } catch { return []; }
    const items = Array.isArray(j?.timeline) ? j.timeline : Array.isArray(j) ? j : [];
    return items.map((e) => ({
      title: e.title?.text || e.title || "",
      author: e.author || "",
      isbn: e.isbn || "",
      activity: e.activity || "",
      when: e.timestamp || e.date || "",
      library: e.library?.text || e.library || "",
      format: e.cover?.format || e.format || "",
      cover: e.cover?.url || null
    }));
  }
  const rows = parseCsv2(t);
  const h = rows.shift().map((x) => x.trim().toLowerCase());
  const col = (n) => h.indexOf(n);
  return rows.filter((r) => r.length > 2).map((r) => ({
    title: r[col("title")] || "",
    author: r[col("author")] || "",
    isbn: r[col("isbn")] || "",
    activity: r[col("activity")] || "",
    when: r[col("timestamp")] || "",
    library: r[col("library")] || "",
    format: r[col("format")] || "",
    cover: col("cover") >= 0 ? r[col("cover")] : null
  }));
}
function libby(body) {
  body.innerHTML = `<div class="own-grid"><div class="panel"><h3 class="h3">Import your Libby history</h3>
      <p class="muted" style="margin:0 0 12px;font-size:13.5px">In Libby, open <strong>Shelf \u2192 Timeline \u2192 Actions \u2192 Export timeline</strong> and save the JSON or CSV file. Every book you borrowed is added to your library as read, with a link to find it in your library again.</p>
      <label class="drop">${icon3("upload")}<input type="file" id="lb-file" accept=".json,.csv,application/json,text/csv"><strong>Choose the timeline file</strong><span>JSON or CSV from Libby</span></label>
      <p class="status" id="lb-s"></p></div><div id="lb-out"></div></div>`;
  $4("#lb-file", body).onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const st = $4("#lb-s", body);
    try {
      const events = parseLibby(await f.text()).filter((x) => x.title);
      if (!events.length) throw new Error("No books found in that file. Export the timeline from Libby as JSON or CSV.");
      const books = /* @__PURE__ */ new Map();
      for (const ev of events) {
        const k = (ev.isbn || ev.title).toLowerCase();
        const b = books.get(k) || { ...ev, events: [] };
        b.events.push(ev);
        books.set(k, b);
      }
      const items = [];
      for (const b of books.values()) {
        const audio = /audio/i.test(b.format);
        const id = "libby-" + (b.isbn || b.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-")).slice(0, 80);
        if (getItem(id)) continue;
        const borrowed = b.events.some((x) => /borrow/i.test(x.activity));
        items.push({
          id,
          type: audio ? "audio" : "book",
          title: b.title,
          author: b.author,
          cover: b.cover || (b.isbn ? `https://covers.openlibrary.org/b/isbn/${b.isbn}-M.jpg?default=false` : null),
          source: { kind: "shelf", format: "libby", isbn: b.isbn, library: b.library },
          origin: `Libby${b.library ? " \xB7 " + b.library : ""}`,
          tags: ["libby", audio ? "audiobook" : "ebook"],
          status: borrowed ? "completed" : "plan",
          rating: 0,
          added: Math.floor((Date.parse(b.events.at(-1).when) || Date.now()) / 1e3)
        });
      }
      await saveItems(items);
      st.className = "status";
      st.textContent = `Added ${plural2(items.length, "title")} from ${plural2(events.length, "timeline entry", "timeline entries")}.`;
      $4("#lb-out", body).innerHTML = items.length ? `<div class="section-head"><h3 class="h3">Added</h3><a class="link-btn" href="#library">Open library ${icon3("next")}</a></div><div class="list">${items.slice(0, 60).map((i) => `<a class="row" href="#item/${esc5(i.id)}">${coverHtml2(i.cover, i.title)}<div class="row-main"><strong>${esc5(i.title)}</strong><span class="sub">${esc5([i.author, i.origin].filter(Boolean).join(" \xB7 "))}</span></div></a>`).join("")}</div>` : "";
    } catch (err) {
      st.className = "status err";
      st.textContent = err.message;
    }
  };
}

// __merge_entry_social-suite.js
var MAP = { clubs: clubs_exports, town: town_exports, story: story_exports, accounts: accounts_exports, own: own_exports };
function render6(view, routeName, params) {
  const mod = MAP[routeName] || clubs_exports;
  return mod.render(view, routeName, params);
}
export {
  render6 as render
};
