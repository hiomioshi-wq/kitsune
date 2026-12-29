// End-to-end verification tests for Clubs & Club Wars (public/js/clubs-data.js).
import assert from "node:assert/strict";

const mem = () => {
  const m = new Map();
  return {
    get length() { return m.size; },
    key(i) { return [...m.keys()][i] ?? null; },
    getItem(k) { return m.has(String(k)) ? m.get(String(k)) : null; },
    setItem(k, v) { m.set(String(k), String(v)); },
    removeItem(k) { m.delete(String(k)); },
    clear() { m.clear(); },
  };
};

globalThis.localStorage = mem();
globalThis.sessionStorage = mem();
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.location = { origin: "https://kitsune.test", hash: "#clubs" };
const stubEl = () => ({ innerHTML: "", textContent: "", style: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, remove() {}, querySelector() { return null; }, appendChild() {}, matches() { return false; } });
globalThis.document = {
  dispatchEvent() {},
  addEventListener() {},
  querySelector() { return stubEl(); },
  createElement() { return stubEl(); },
};

const {
  loadClubsState,
  getClub,
  getClubPower,
  getLeagueTier,
  createCustomClub,
  encodeClubInvite,
  decodeClubInvite,
  clubInviteUrl,
  joinClubFromInvite,
  contributeClubProgress,
  decodeProgressReceipt,
  importProgressReceipt,
  startClubWar,
  executeWarAction,
  useWarSmokeBomb,
  useWarLanternFlare,
  triggerReadingSurge,
  claimWarRewards,
  unlockClubRelic,
  startBossRaid,
  attackBossRaid,
  claimBossReward,
  startSeasonCup,
  fightSeasonCupMatch,
  claimClubMission,
  claimWeeklyDividend,
  claimClubAchievement,
  toggleMemberActive,
  trainClubMember,
  applyP2pWarSupport,
  clubChallengeUrl,
  decodeClubChallenge,
  acceptClubChallenge,
  CLUB_RELICS,
  CLUB_BOSSES,
  CLUB_ACHIEVEMENTS,
  CLUB_PASS_TIERS,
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
  importClubBackup,
} = await import("../public/js/clubs-data.js");

const { loadCurrency } = await import("../public/js/currency.js");

// 1. Starter state & league tiers
let st = await loadClubsState();
assert.equal(st.clubs.length, 8, "Should initialize 8 starter clubs");
assert.equal(CLUB_RELICS.length, 8, "Should have 8 relics");
assert.equal(CLUB_BOSSES.length, 5, "Should have 5 bosses");
assert.equal(CLUB_ACHIEVEMENTS.length, 10, "Should have 10 achievements");
assert.equal(CLUB_PASS_TIERS.length, 10, "Should have 10 season pass tiers");
assert.equal(getLeagueTier(1000).name, "Bronze Fox");
assert.equal(getLeagueTier(1100).name, "Silver Lantern");
assert.equal(getLeagueTier(1200).name, "Gold Kitsune");
assert.equal(getLeagueTier(1300).name, "Astral Sovereign");

// 2. Create custom club
const created = await createCustomClub({
  name: "Velvet Foxes",
  tag: "VFOX",
  emblem: "🦊",
  color: "#ff7a59",
  motto: "Read fast, strike faster.",
  specialty: "attack",
});
assert.equal(created.ok, true);
assert.equal(created.club.tag, "VFOX");
st = created.state;
const myClub = getClub(st);
assert.ok(myClub, "Should have active custom club");
assert.ok(getClubPower(myClub) > 0, "Club power should be positive");

// 3. Invite link encode/decode & joinClubFromInvite
const invUrl = clubInviteUrl(myClub, "Sammy");
assert.ok(invUrl.startsWith("https://kitsune.test/#clubs/join/"));
const decodedInv = decodeClubInvite(invUrl);
assert.equal(decodedInv.name, "Velvet Foxes");
assert.equal(decodedInv.tag, "VFOX");
assert.equal(decodedInv.inviter, "Sammy");
const starterInv = decodeClubInvite("club-archivists");
assert.equal(starterInv.id, "club-archivists");

// Simulate another user joining via invite link
const joined = await joinClubFromInvite(decodedInv, "GuestReader");
assert.equal(joined.ok, true);
assert.equal(getClub(joined.state).id, myClub.id);

// 4. Contribute to club progress & milestone rollover + receipt link round-trip
const c1 = await contributeClubProgress({ amount: 120, source: "Reading Log", note: "Ch. 1-5" });
assert.equal(c1.ok, true);
assert.ok(c1.clearedNow >= 1, "Contributing 120 should clear at least 1 milestone");
assert.ok(c1.receiptToken, "Should return a shareable progress receipt token");

const rec = decodeProgressReceipt(`https://kitsune.test/#clubs/sync/${c1.receiptToken}`);
assert.equal(rec.clubId, myClub.id);
assert.equal(rec.amount, c1.pts);
const imp1 = await importProgressReceipt(rec);
assert.equal(imp1.ok, true);
const impDup = await importProgressReceipt(rec);
assert.equal(impDup.ok, false, "Duplicate receipt should be rejected");

// 5. Club War full cycle (Skirmish: 5 rounds)
const warStart = await startClubWar({ tierId: "skirmish", rivalId: "club-foxhold" });
assert.equal(warStart.ok, true);
assert.equal((await applyP2pWarSupport("Alex")).ok, true);
assert.equal((await useWarSmokeBomb()).ok, true);
assert.equal((await useWarLanternFlare()).ok, true);
assert.equal((await triggerReadingSurge()).ok, true);

for (let i = 0; i < 5; i++) {
  const act = await executeWarAction(i % 2 === 0 ? "blitz" : "fortify", "bridge");
  assert.equal(act.ok, true);
}
const warDone = await loadClubsState();
assert.equal(warDone.activeWar.finished, true, "5-round skirmish should finish after 5 moves");
const warClaim = await claimWarRewards();
assert.equal(warClaim.ok, true);
assert.ok(warClaim.rewards.koban > 0, "Should award Koban");

// 6. Club Relics, Training, Squad Toggle, Missions, Dividend, Achievements
st = await loadClubsState();
const myC = getClub(st);
assert.equal((await trainClubMember(myC.members[0].id)).ok, true);
assert.equal((await toggleMemberActive(myC.members[1].id)).ok, true);
assert.equal((await unlockClubRelic("rel_standard")).ok, true);
assert.equal((await claimClubMission("m_progress")).ok, true);
assert.equal((await claimWeeklyDividend()).ok, true);
assert.equal((await claimClubAchievement("ach_join")).ok, true);

// 7. Club Boss Raid
assert.equal((await startBossRaid("boss_leviathan")).ok, true);
for (let i = 0; i < 4; i++) {
  const atk = await attackBossRaid("squad");
  if (!atk.ok) break;
}
while (!(await loadClubsState()).bossRaid?.defeated) {
  const rAtk = await attackBossRaid("reading");
  assert.equal(rAtk.ok, true);
}
assert.equal((await claimBossReward()).ok, true);

// 8. Season Cup
assert.equal((await startSeasonCup()).ok, true);
const cupRes = await fightSeasonCupMatch();
assert.equal(cupRes.ok, true);

// 9. Club War Challenge Links
const chalUrl = clubChallengeUrl(st.clubs.find((c) => c.id === "club-starfall"), "Orion");
assert.ok(chalUrl.startsWith("https://kitsune.test/#clubs/challenge/"));
const decodedChal = decodeClubChallenge(chalUrl);
assert.equal(decodedChal.id, "club-starfall");
const acceptedChal = await acceptClubChallenge(decodedChal);
assert.equal(acceptedChal.ok, true);
assert.equal(acceptedChal.state.activeWar.rivalClubId, "club-starfall");
assert.ok(acceptedChal.state.activeWar.modifier?.id, "War should roll a battlefield modifier");

// 10. Clubs 2.0: Book of the Week, Polls, Expeditions, Season Pass, Roles & Backup
assert.equal((await setClubBookOfWeek({ title: "Blackwood Vol. 1", totalChapters: 5 })).ok, true);
const bowRes = await advanceBookOfWeek(5);
assert.equal(bowRes.ok, true);
assert.equal(bowRes.finished, true);

const pollRes = await createClubPoll({ question: "Next read?", options: "Blackwood, Moonwake" });
assert.equal(pollRes.ok, true);
assert.equal((await voteClubPoll(pollRes.poll.id, 0)).ok, true);

const expRes = await startClubExpedition("exp_saltwick");
assert.equal(expRes.ok, true);
assert.equal((await completeClubExpedition(expRes.expedition.id, true)).ok, true);

const passCheck = getPassProgress(await loadClubsState());
assert.ok(passCheck.currentTier >= 1, "Should have reached at least Season Pass Tier 1");
assert.equal((await claimPassTier(1)).ok, true);
await claimAllPassTiers();

const myClubNow = getClub(await loadClubsState());
assert.equal((await promoteClubMember(myClubNow.members[0].id, "Officer")).ok, true);

const backupJson = await exportClubBackup();
assert.ok(backupJson.includes("Velvet Foxes"));
assert.equal((await importClubBackup(backupJson)).ok, true);

const cur = await loadCurrency();
assert.ok(cur.balance > 50, "Player should have earned Koban across club activities");

console.log("ALL_CLUB_TESTS_PASSED", {
  club: getClub(await loadClubsState()).name,
  kobanBalance: cur.balance,
  warHistory: (await loadClubsState()).warHistory.length,
  trophies: (await loadClubsState()).trophies.length,
});
process.exit(0);
