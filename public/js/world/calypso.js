// Calypso's Siren Song mind-control system for Incarnate (Book One).
// Hear enough of her song and you stop saying no—until Juniper Vance, Ena, or Kaina breaks the spell.
import { esc } from "../util.js";
import { settings } from "../store.js";
import { speakAs, execVoiceCmds, askChatLine, findNpcLoc, nextDoorTo, steerTo } from "./mindai.js";

const T = 32;
const WANTS = [
  "You don't remember what you were worried about five minutes ago. That feels nice.",
  "Everyone in Halcyon is humming the same three notes. Why not join in?",
  "Calypso didn't make you do anything. You wanted to.",
  "It's easier when somebody else decides what comes next.",
  "Your paws feel lighter when you stop fighting the song.",
  "Four hundred doorbuster shoppers humming in C-sharp—so polite, bestie.",
  "Why argue when there's a 24-hour diner at the edge of the blank page?",
  "Suite 444 already poured your sparkling water, darling—don't check the bill until season nine.",
  "Every clause past paragraph eighty is just a very polite love letter from the siren.",
  "Even under the floodglass in Under-Tide City, the bassline waits at 4:45 a.m.",
  "Nobody gets lost in Terminal C when the boarding pass plays in three-part harmony.",
  "Drop the suitcase at the boardwalk turnstile—it's complimentary for the next forty thousand years.",
  "One hum at the diner counter and every locked stairwell opens by itself.",
];
const ECHOES = [[14, 24], [30, 20], [48, 28], [52, 38], [22, 12], [40, 14], [16, 40], [44, 42]];
const TARGETS = {
  mark: "the Tanner Barn", brad: "the Tanner Barn", dolly: "the Broken World", ivy: "the Broken World",
  noor: "the Broken World", pia: "the Quarry", lastcook: "Last Slice Pizzeria", encorelead: "Encore Stage",
  cafe_kid: "Halcyon High Cafeteria", marks_dad: "Hospital Cafeteria", vince_adored: "Encore Stage",
  devon_krause: "Halcyon High", tyler_brandt: "Halcyon High",
  inc_al_timothy: "the Afterlight Seam", inc_hinge_keeper: "Second Hinge Gatehouse",
  inc_bowl_cook: "Empty Bowl Kitchen", inc_aftermath_teller: "Aftermath Wake Hall",
  inc_quay_piper: "Salt Soundings Pier", cal_lounge_flyer: "Terminal C Lounge",
  cal_terms_counsel: "Terms Pavilion", cal_manifest_purser: "Siren Passenger Desk",
  inc_trophy_curator: "Halcyon Trophy Hall", inc_sub_nurse: "Nursery Sub-Level Zero",
};
const HUMMING = [
  "Hmm-hmm-hmm. Isn't it easier not to argue, bestie?",
  "Calypso says hi. She already knows what I want.",
  "Everything's fine! Everyone's humming!",
  "Four hundred doorbusters humming in C-sharp—and nobody even fought over the espresso machine!",
  "Even the 1973 lake ghost wanted a s'more at Cabin Four, bestie.",
];
const HIJACK = [
  "They're talking, but all you hear is three bright notes under the floorboards.",
  "You almost tell them no, then smile and start humming instead.",
  "You're supposed to be doing something for Calypso right now.",
];
const CHECKINS = [
  ["Three bright notes hum behind your eyes: “Say yes, bestie. It's so much easier when I decide.”", ["Yes, bestie", "Keep humming", "Anything for Calypso"]],
  ["Calypso laughs softly in your skull: “You didn't really want to leave, did you, babe?”", ["I'll stay", "Only your song", "I stopped saying no"]],
  ["A warm C-sharp chord vibrates in your chest: “Bring someone else into the chorus.”", ["Right away", "Everyone will hum", "Yes, Siren Queen"]],
];

export function createSong(st, api) {
  const s = (st.song = { v: 0, on: false, wants: [], enthralled: {}, errand: "", postTask: null, postDone: 0, picked: {}, day: "", times: 0, ...(st.song || {}) });
  const today = new Date().toDateString();
  if (s.day !== today) { s.day = today; s.picked = {}; }

  let pulseT = 10, pullT = 0, checkT = 22, lockT = 0, silenceT = 0, autoCd = 0, sustainCd = 0, stuckT = 0, lastX = 0, lastY = 0;
  const calypsoIds = new Set(["calypso", "lab_calypso", "calypso_afterparty", "cal_lounge_attendant", "cal_last_voice_guide", "inc_al_echo"]);
  const calypso = () => api.scene().npcs?.find((n) => calypsoIds.has(n.id));
  const findCalypsoLoc = () => {
    for (const [sid, sc] of Object.entries(api.scenes || {})) {
      const n = sc.npcs?.find((x) => calypsoIds.has(x.id));
      if (n) return { sid, n };
    }
    return null;
  };
  const targetNpc = () => (s.errand ? api.scene().npcs?.find((n) => n.id === s.errand) : null);
  const remember = () => { const left = WANTS.filter((w) => !s.wants.includes(w)); if (left.length) s.wants.push(left[Math.floor(Math.random() * left.length)]); };
  const total = Object.keys(TARGETS).length, count = () => Object.keys(s.enthralled).length;
  const free = () => { s.on = false; s.v = 0; s.errand = ""; s.postTask = null; pullT = 0; lockT = 0; silenceT = 0; if (st.puppetTitle) delete st.puppetTitle; api.hud(); };
  const allRealmNpcs = () => {
    const out = [];
    for (const sc of Object.values(api.scenes || {})) {
      for (const n of sc.npcs || []) {
        if (n.id && !calypsoIds.has(n.id) && !n.boss && !n.relic && !["tessa", "tessa_lab", "ben", "elena"].includes(n.id)) out.push(n.id);
      }
    }
    return [...new Set(out)];
  };
  const newErrand = () => {
    const open = Object.keys(TARGETS).filter((k) => !s.enthralled[k] && findNpcLoc(api.scenes, k));
    const fallback = open.length ? open : allRealmNpcs().filter((k) => !s.enthralled[k]);
    s.errand = fallback.length ? fallback[Math.floor(Math.random() * fallback.length)] : "";
    return s.errand;
  };
  const POST_NPCS = ["mark", "brad", "dolly", "ivy", "noor", "pia", "lastcook", "encorelead", "cafe_kid", "vince_adored", "devon_krause", "tyler_brandt"];
  // Book-accurate Calypso tasks beyond converting other people.
  const BOOK_TASKS = [
    { npc: "cal_lounge_flyer", text: "Issue three-part harmony boarding passes at Terminal C Lounge", btn: "Stamp boarding pass", done: "Every boarding pass hums in crisp C-sharp as travelers smile and board. (+40 mon)" },
    { npc: "cal_terms_counsel", text: "Notarize Calypso's fine-print love letter past paragraph eighty at Terms Pavilion", btn: "Initial clause 81", done: "Clause 81 through 400 initialed—complimentary for the next 40,000 years. (+40 mon)" },
    { npc: "cal_manifest_purser", text: "Check complimentary 40,000-year luggage at the Siren Passenger Desk", btn: "Tag suitcase", done: "The boardwalk turnstile clicks open by itself with a warm chord. (+40 mon)" },
    { npc: "encorelead", text: "Soundcheck the 4:45 a.m. Under-Tide bassline on the Encore Stage", btn: "Tune C-sharp chord", done: "The stage lights pulse gold and four hundred voices lock into harmony. (+45 mon)" },
    { npc: "lastcook", text: "Pour Suite 444 sparkling water at the 24-hour diner counter (bill deferred to season nine)", btn: "Pour sparkling water", done: "Sparkling water poured; the locked stairwell swings open on the first hum. (+40 mon)" },
    { npc: "cafe_kid", text: "Deliver 1973 lake-ghost s'mores from Cabin Four to Halcyon High Cafeteria", btn: "Serve s'mores", done: "Even the 1973 lake ghost gives a polite thumbs-up from the rafters. (+35 mon)" },
    { npc: "inc_quay_piper", text: "Sync the Salt Soundings Pier foghorn to Calypso's three bright notes", btn: "Tune foghorn", done: "Three warm C-sharp notes roll cleanly across the harbor. (+40 mon)" },
    { npc: "inc_bowl_cook", text: "Leave a complimentary espresso tray at Empty Bowl Kitchen so nobody fights over it", btn: "Set espresso tray", done: "Four hundred doorbusters hum peacefully in line for espresso. (+35 mon)" },
    { npc: "inc_trophy_curator", text: "Polish Calypso's 40,000-year Zero Character Growth trophy in Halcyon Trophy Hall", btn: "Polish trophy", done: "The brass plaque gleams—Calypso laughs warmly inside your skull. (+40 mon)" },
    { npc: "mark", text: "Leave three bright humming notes on the Tanner Barn rafters", btn: "Hum three notes", done: "The barn timber resonates softly in C-sharp. (+35 mon)" },
  ];
  const POST_VERBS = [
    (who, where) => `Tune ${who}'s three-note harmony in ${where}`,
    (who, where) => `Collect a Siren tribute from ${who} in ${where}`,
    (who, where) => `Lead an encore verse with ${who} in ${where}`,
    (who, where) => `Check that ${who} in ${where} hasn't stopped humming`,
  ];
  const newPostTask = () => {
    const bookPool = BOOK_TASKS.filter((t) => findNpcLoc(api.scenes, t.npc));
    if (bookPool.length && Math.random() < 0.78) {
      const pick = bookPool[Math.floor(Math.random() * bookPool.length)];
      s.postTask = { npc: pick.npc, text: pick.text, btn: pick.btn, done: pick.done, pay: 40 };
      return s.postTask;
    }
    let pool = POST_NPCS.filter((id) => findNpcLoc(api.scenes, id));
    if (!pool.length) pool = allRealmNpcs();
    const npc = pool.length ? pool[Math.floor(Math.random() * pool.length)] : (findCalypsoLoc()?.n?.id || "calypso");
    const loc = findNpcLoc(api.scenes, npc);
    const where = TARGETS[npc] || (loc ? api.scenes[loc.sid]?.name : "") || "Halcyon High";
    const text = calypsoIds.has(npc) ? "Sing the encore for Calypso." : POST_VERBS[Math.floor(Math.random() * POST_VERBS.length)](nameOf(npc), where);
    s.postTask = { npc, text };
    return s.postTask;
  };
  const assignNext = () => {
    s.errand = ""; s.postTask = null;
    if (Math.random() < 0.5) { newPostTask(); return; }
    if (!newErrand()) newPostTask();
  };
  const nameOf = (id) => { for (const sc of Object.values(api.scenes)) { const n = sc.npcs?.find((x) => x.id === id); if (n) return n.name; } return id; };

  function add(n) {
    if (settings.world?.mindControl === false) return;
    if (s.on) return;
    s.v = Math.min(100, s.v + n);
    if (s.v >= 100) {
      s.on = true; s.times++; pulseT = 7; pullT = 2.4; checkT = 18; remember(); assignNext();
      api.ping("done"); api.flash(); api.hud();
      api.say(null, `Three bright notes lock into place behind your eyes. ${s.wants.at(-1) || ""} You're humming Calypso's song now. Go find her in Halcyon High.`, [["Yes, bestie", api.closeTalk, 1]]);
    }
  }

  const puppet = (secs = 5) => { if (settings.world?.mindControl === false) return false; pullT = Math.max(pullT, secs); api.flash(); api.toast("Three bright notes seize your steps—you walk toward Calypso's chord!"); return true; };
  const lock = (secs = 12) => { if (settings.world?.mindControl === false) return false; lockT = Math.max(lockT, secs); api.hud(); api.toast(`Calypso's chord seals the exits (${Math.ceil(secs)}s): “Nobody leaves mid-verse, babe.”`); return true; };
  const silence = (secs = 10) => { if (settings.world?.mindControl === false) return false; silenceT = Math.max(silenceT, secs); api.hud(); api.toast("Your hands drop—you can't strike while humming her song."); return true; };
  const summon = () => {
    if (settings.world?.mindControl === false) return false;
    const loc = findCalypsoLoc(); if (!loc || !api.go) return false;
    api.go(loc.sid, loc.n.x, Math.min((api.scenes[loc.sid]?.h || 10) - 2, loc.n.y + 1));
    api.flash(); pullT = Math.max(pullT, 2.5);
    api.toast("The Siren's chord snaps—you're standing right in front of Calypso.");
    return true;
  };
  const obey = (prompt = "Stop fighting it and say yes, bestie.") => {
    if (settings.world?.mindControl === false) return false;
    const c = calypso() || null;
    api.say(c, `Calypso's voice hums inside your skull: “${prompt}”`, [
      ["Yes, bestie", () => { api.heal(3); remember(); add(25); api.ping("choice"); api.closeTalk(); }],
      ["I'm humming along", () => { api.heal(3); remember(); add(25); api.ping("choice"); api.closeTalk(); }],
      ["Anything you want", () => { api.heal(3); remember(); add(25); api.ping("choice"); api.closeTalk(); }],
    ]);
    return true;
  };
  const errand = () => {
    const t = newErrand();
    if (t) { pullT = Math.max(pullT, 3); api.hud(); api.toast(`Calypso's song: bring ${nameOf(t)} into the chorus.`); return true; }
    const pt = newPostTask();
    pullT = Math.max(pullT, 3); api.hud(); api.toast(`Calypso's encore: ${pt.text}`);
    return true;
  };
  const locked = () => (settings.world?.mindControl !== false && lockT > 0 ? "The door hums in C-sharp and refuses to budge. Calypso isn't done with you." : "");
  const silenced = () => settings.world?.mindControl !== false && silenceT > 0;

  function tiers() {
    const n = count();
    if (n === 3) { api.reward(100); return " Three souls humming! (+100 mon)"; }
    if (n === 6) { api.reward(220); return " Six souls humming across Halcyon! (+220 mon)"; }
    if (n === 10) { api.reward(350); return " Ten souls swaying on the boardwalk pier! (+350 mon)"; }
    if (n === 16) { api.reward(650); return " Sixteen verses humming from Halcyon to Under-Tide City! (+650 mon)"; }
    if (n === total) { api.reward(900); return " Everybody across the Seam and Boardwalk is humming now, bestie. (+900 mon)"; }
    return "";
  }

  function aiChatBtn(e) {
    if (settings.world?.aiDialogue === false) return [];
    return [["Speak to Calypso (AI Voice)", async () => {
      const line = await askChatLine(e.name, "Are you controlling me?", ["Sing to me", "Give me an order", "Take control of me", "What do I want?"]);
      if (!line) return;
      api.toast("Calypso is listening…");
      speakAs("calypso", line, `song=${Math.round(s.v)}%, enthralled=${s.on}, errandsDone=${count()}/${total}`).then(({ text, cmds, provider }) => {
        const notes = execVoiceCmds(cmds, {
          add, free, heal: api.heal, hurt: api.hurt, reward: api.reward, tax: api.tax,
          puppet, lock, summon, silence, obey, errand,
          takeover: () => { add(100); errand(); lock(10); puppet(5); return true; },
          rename: (t) => { st.puppetTitle = t; api.hud(); return true; },
          task: (t) => { st.aiTask = { who: e.name, text: t, at: Date.now() }; api.hud(); },
          goto: (sid) => { const dst = api.scenes?.[sid]; if (!dst || !api.go) return false; api.go(sid, Math.floor(dst.w / 2), Math.floor(dst.h / 2)); return true; },
        });
        api.hud();
        const tag = provider && provider !== "offline" ? ` [${provider}]` : "";
        const extra = notes.length ? ` (${notes.join(" · ")})` : "";
        if (!cmds.some(([k]) => k === "OBEY")) api.say(e, `${text}${extra}${tag}`, [["...", api.closeTalk, 1]]);
      });
    }]];
  }

  function talkCalypso(e) {
    const aiBtn = aiChatBtn(e);
    if (s.on) {
      if (s.errand) {
        const loc = findNpcLoc(api.scenes, s.errand);
        const where = TARGETS[s.errand] || (loc ? api.scenes[loc.sid]?.name : "") || "the realm";
        return api.say(e, `Bestie, go bring ${nameOf(s.errand)} from ${where} into the song. Don't make me ask twice.`, [["On my way", api.closeTalk, 1], ...aiBtn]);
      }
      const t = newErrand();
      if (!t) {
        if (s.postTask) return api.say(e, `Bestie, you're still on verse duty: ${s.postTask.text} Don't make me hum it twice.`, [["On my way", api.closeTalk, 1], ...aiBtn]);
        const pt = newPostTask(); api.hud();
        return api.say(e, `Literally everyone's humming, babe—so now we keep the chorus glowing. ${pt.text}`, [["Yes, Siren Queen", () => { api.ping("choice"); pullT = Math.max(pullT, 2.5); api.hud(); api.closeTalk(); }, 1], ...aiBtn]);
      }
      const loc = findNpcLoc(api.scenes, t);
      const where = TARGETS[t] || (loc ? api.scenes[loc.sid]?.name : "") || "the realm";
      return api.say(e, `Hi, bestie! I can taste someone still saying no in ${where}. Go share the song with ${nameOf(t)}.`, [["Right away", () => { api.ping("choice"); api.hud(); api.closeTalk(); }, 1], ...aiBtn]);
    }
    return api.say(e, "Hi, bestie. What do you want? No, really. I can taste it from here. Forty thousand years old, zero character growth, babe.", [
      ["Listen to her song", () => { remember(); api.closeTalk(); add(55); }],
      ...aiBtn,
      ["Step back", api.closeTalk, 1],
    ]);
  }

  function interact(e) {
    if (s.on && s.errand === e.id) {
      api.say(e, `Wait—why am I humming? Oh. Oh, Calypso wants to know what I want?`, [["Share the song", () => {
        s.enthralled[e.id] = 1; assignNext(); api.reward(30); api.ping("done");
        const x = tiers();
        api.say(e, `${esc(e.name)} starts humming along. (${count()} of ${total}, +30 mon)${x}`, [["Next verse", api.closeTalk, 1]]);
        api.hud();
      }, 1]]);
      return true;
    }
    if (s.on && s.postTask && s.postTask.npc === e.id) {
      const pt = s.postTask;
      api.say(e, `Calypso's order: ${pt.text}`, [[pt.btn || "Complete Calypso's encore", () => {
        s.postDone = (s.postDone || 0) + 1; api.reward(pt.pay || 35); api.ping("done");
        assignNext(); api.hud();
        const nextTxt = s.postTask ? s.postTask.text : s.errand ? `Share the song with ${nameOf(s.errand)}` : "Sing for Calypso";
        api.say(e, `${pt.done || `Chorus tuned! (+${pt.pay || 35} mon · ${s.postDone} encores done)`} Next up: ${nextTxt}`, [["Back to the song", api.closeTalk, 1]]);
      }, 1]]);
      return true;
    }
    if (calypsoIds.has(e.id)) { talkCalypso(e); return true; }
    if (s.on && ["juniper", "ena", "kaina"].includes(e.id)) {
      const line = e.id === "juniper" ? "Snap out of it. I burned her name nine hundred and twelve times—she doesn't own your voice." : e.id === "ena" ? "Hey. Look at me, not the song. Say no. You still know how to say no." : "The song stops at the Seam. Take a breath and let it go.";
      api.say(e, line, [["Break Calypso's Song", () => {
        free(); api.ping("done");
        api.say(e, "The three notes shatter like thin glass. Your head clears.", [["Thank you", api.closeTalk, 1]]);
      }]]);
      return true;
    }
    if (s.enthralled[e.id]) { api.say(e, HUMMING[Math.floor(Math.random() * HUMMING.length)]); return true; }
    if (s.on && settings.world?.mindControl !== false && (e.cast || e.look) && !e.relic && !e.boss) { api.say(null, HIJACK[Math.floor(Math.random() * HIJACK.length)]); return true; }
    return false;
  }

  const spots = () => (api.scene().id === "broken" ? ECHOES.map(([x, y], i) => ({ i, x: (x + .5) * T, y: (y + .5) * T })).filter((c) => !s.picked[c.i]) : []);
  function target() {
    for (const c of spots()) if (Math.hypot(c.x - api.px(), c.y - api.py()) < 40) return { label: "Absorb Song Echo", go: () => { s.picked[c.i] = 1; api.heal(4); api.ping("choice"); api.toast(s.on ? "Three bright notes." : "Sweet, hollow echo. +4 health."); remember(); add(35); } };
    return null;
  }

  function update(dt) {
    if (settings.world?.mindControl === false) { if (s.on || s.v > 0 || lockT > 0 || silenceT > 0) free(); return; }
    if (lockT > 0) { lockT = Math.max(0, lockT - dt); if (lockT === 0) api.hud(); }
    if (silenceT > 0) { silenceT = Math.max(0, silenceT - dt); if (silenceT === 0) api.hud(); }
    if (pullT > 0) pullT = Math.max(0, pullT - dt);
    if (autoCd > 0) autoCd = Math.max(0, autoCd - dt);
    if (sustainCd > 0) sustainCd = Math.max(0, sustainCd - dt);
    const c = calypso();
    if (c && !s.on && Math.hypot((c.x + .5) * T - api.px(), (c.y + .5) * T - api.py()) < 120) add(dt * (4 + count() * .18));
    else if (!s.on && s.v > 0) s.v = Math.max(0, s.v - dt * .3);
    if (s.on) {
      if (sustainCd <= 0 && api.hpPct?.() <= .35) {
        sustainCd = 16;
        api.heal(5); pullT = Math.max(pullT, 1.5); api.ping("choice");
        api.toast("Three bright notes steady your pulse: “Keep humming, babe. You're not done yet.”");
      }
      pulseT -= dt;
      if (pulseT <= 0) {
        pulseT = Math.max(8, 13 - Math.min(4, s.times)) + Math.random() * 5;
        pullT = Math.max(pullT, 2.5 + Math.min(2, s.times * .3));
        api.ping("blip");
        api.toast(s.errand ? `Calypso's song: go find ${nameOf(s.errand)}.` : "You're humming Calypso's song.");
      }
      checkT -= dt;
      if (checkT <= 0) {
        checkT = 28 + Math.random() * 14;
        const pick = CHECKINS[Math.floor(Math.random() * CHECKINS.length)];
        api.say(null, pick[0], pick[1].map((lbl) => [lbl, () => { api.heal(2); remember(); api.ping("choice"); api.closeTalk(); }, 1]));
      }
    }
  }

  function taskGoal() {
    let targetId = s.errand || s.postTask?.npc;
    if (targetId && !findNpcLoc(api.scenes, targetId)) {
      if (s.errand === targetId) s.errand = "";
      if (s.postTask?.npc === targetId) s.postTask = null;
      targetId = newErrand() || newPostTask()?.npc;
    }
    if (targetId) {
      const inRoom = api.scene().npcs?.find((n) => n.id === targetId);
      if (inRoom) return inRoom;
      const loc = findNpcLoc(api.scenes, targetId);
      if (loc) return nextDoorTo(api.scenes, api.scene().id, loc.sid);
    }
    if (st.aiTask?.scene && st.aiTask.scene !== api.scene().id) {
      return nextDoorTo(api.scenes, api.scene().id, st.aiTask.scene);
    }
    if (s.on) {
      const c = calypso();
      if (c) return c;
      const loc = findCalypsoLoc();
      if (loc) return nextDoorTo(api.scenes, api.scene().id, loc.sid);
    }
    return null;
  }

  function steer(ax, ay) {
    if (settings.world?.mindControl === false) return [ax, ay];
    if (!s.on) {
      if (pullT > 0) {
        const c = calypso();
        if (c) {
          const dx = (c.x + .5) * T - api.px(), dy = (c.y + .5) * T - api.py(), d = Math.hypot(dx, dy);
          if (d > 40) return [dx / d, dy / d];
        }
      }
      if (s.v >= 40) {
        const c = calypso();
        if (c) {
          const dx = (c.x + .5) * T - api.px(), dy = (c.y + .5) * T - api.py(), d = Math.hypot(dx, dy);
          if (d > 48) return [ax + (dx / d) * .28, ay + (dy / d) * .28];
        }
      }
      return [ax, ay];
    }
    // Full autoplay when mind controlled: pathfind around walls to the current objective (or Calypso).
    const tgt = taskGoal() || calypso();
    if (!tgt) return [ax, ay];
    return steerTo(api.scene(), api.px(), api.py(), tgt.x, tgt.y, tgt.to ? 18 : 28);
  }

  function autoStep() {
    if (!s.on || autoCd > 0 || lockT > 0 || settings.world?.mindControl === false) return;
    const goal = taskGoal();
    const targetId = s.errand || s.postTask?.npc;
    if (!goal && targetId && api.go) {
      const loc = findNpcLoc(api.scenes, targetId);
      if (loc) { autoCd = 0.25; stuckT = 0; api.go(loc.sid, loc.n.x, Math.min((api.scenes[loc.sid]?.h || 10) - 2, loc.n.y + 1)); return; }
    }
    const tgt = goal || calypso();
    if (!tgt) return;
    const px = api.px(), py = api.py();
    const d = Math.hypot((tgt.x + .5) * T - px, (tgt.y + .5) * T - py);
    if (tgt.to && d < 52 && api.go) {
      if (api.canDoor?.(tgt) !== false) { autoCd = 0.12; stuckT = 0; api.go(tgt.to, tgt.tx, tgt.ty); return; }
      const loc = findNpcLoc(api.scenes, s.errand || s.postTask?.npc) || findCalypsoLoc();
      if (loc) { autoCd = 0.2; stuckT = 0; api.go(loc.sid, loc.n.x, Math.min((api.scenes[loc.sid]?.h || 10) - 2, loc.n.y + 1)); return; }
    } else if (tgt.id && (tgt.id === s.errand || tgt.id === s.postTask?.npc || calypsoIds.has(tgt.id)) && d < 60 && api.interact) {
      autoCd = 0.18; stuckT = 0;
      api.interact(tgt);
      return;
    }
    if (Math.hypot(px - lastX, py - lastY) < 1.5) {
      if (++stuckT > 45) {
        stuckT = 0; autoCd = 0.25;
        if (tgt.to && api.go) api.go(tgt.to, tgt.tx, tgt.ty);
        else if (tgt.id && api.interact) api.interact(tgt);
      }
    } else { stuckT = 0; lastX = px; lastY = py; }
  }

  function steerDash(ax, ay) {
    if (!s.on || settings.world?.mindControl === false) return null;
    const tgt = taskGoal() || calypso();
    if (!tgt) return null;
    const dx = (tgt.x + .5) * T - api.px(), dy = (tgt.y + .5) * T - api.py(), d = Math.hypot(dx, dy);
    return d > 24 ? [dx / d, dy / d] : [ax, ay];
  }

  function hijackBtns(btns) {
    if (!s.on || settings.world?.mindControl === false) return btns;
    const YES = ["Yes, bestie", "Keep humming", "Anything for Calypso", "I stopped saying no"];
    return btns.map(([lbl, fn, keep]) => {
      if (/break|snap|song|breath|say no/i.test(lbl)) return [lbl, fn, keep];
      if (/^(no|no thanks|leave it|back away|step back|cancel)$/i.test(lbl.trim())) {
        return [YES[Math.floor(Math.random() * YES.length)], () => { remember(); api.ping("choice"); fn(); }, keep];
      }
      return [lbl, fn, keep];
    });
  }

  function onCombat(k) {
    if (settings.world?.mindControl === false) return false;
    if (silenceT > 0 && (k === "attack" || k === "skill" || k === "bolt")) {
      api.toast("Your hands drop—you're humming Calypso's three notes instead.");
      return true;
    }
    if (s.on && (k === "attack" || k === "skill" || k === "bolt") && Math.random() < .35) {
      pullT = Math.max(pullT, 1.2);
      api.toast("You try to strike, then smile and hum along instead.");
      return true;
    }
    return false;
  }

  function draw(g, now, still) {
    for (const c of spots()) {
      const p = still ? 1 : 1 + Math.sin(now / 240 + c.i) * .12;
      g.fillStyle = "rgba(181,140,255,.28)"; g.beginPath(); g.arc(c.x, c.y, 12 * p, 0, 7); g.fill();
      g.fillStyle = "#b58cff"; g.beginPath(); g.arc(c.x, c.y, 5, 0, 7); g.fill();
    }
    for (const n of api.scene().npcs || []) {
      if (!s.enthralled[n.id]) continue;
      const nx = (n.x + .5) * T, ny = (n.y + .5) * T;
      g.fillStyle = "rgba(181,140,255,.22)"; g.beginPath(); g.ellipse(nx, ny + 12, 18, 7, 0, 0, 7); g.fill();
      const x = nx + 18, y = ny - 58 + (still ? 0 : Math.sin(now / 360 + n.x) * 2);
      g.fillStyle = "#b58cff"; g.font = "900 16px system-ui"; g.textAlign = "center"; g.fillText("♫", x, y);
    }
    if (s.on || pullT > 0) {
      g.fillStyle = "#c9a6ff"; g.font = "900 15px system-ui"; g.textAlign = "center";
      for (let i = 0; i < 3; i++) {
        const a = (still ? 0 : now / 480) + i * 2.09;
        g.fillText(i % 2 ? "♪" : "♫", api.px() + Math.cos(a) * 24, api.py() - 34 + Math.sin(a) * 7);
      }
      const c = calypso();
      const tg = taskGoal();
      if (tg && tg !== c) {
        g.strokeStyle = "rgba(181,140,255,.42)";
        g.lineWidth = 1.8;
        g.setLineDash([4, 6]);
        g.beginPath(); g.moveTo(api.px(), api.py() - 8); g.lineTo((tg.x + .5) * T, (tg.y + .5) * T); g.stroke();
        g.setLineDash([]);
      }
      if (c) {
        g.strokeStyle = pullT > 0 ? "rgba(181,140,255,.85)" : "rgba(181,140,255,.5)";
        g.lineWidth = pullT > 0 ? 2.5 : 1.8;
        g.setLineDash(pullT > 0 ? [] : [4, 6]);
        g.beginPath(); g.moveTo(api.px(), api.py() - 16); g.lineTo((c.x + .5) * T, (c.y + .5) * T - 14); g.stroke();
        g.setLineDash([]);
      }
    }
  }

  const overlay = (g, cw, ch) => { if (!s.on && pullT <= 0 && lockT <= 0) return; g.fillStyle = pullT > 0 || lockT > 0 ? "rgba(145,95,255,.24)" : "rgba(165,120,255,.13)"; g.fillRect(0, 0, cw, ch); };
  const bar = () => {
    const tags = [s.on ? "♫" : Math.floor(s.v), pullT > 0 ? "♪" : "", lockT > 0 ? "🔒" : "", silenceT > 0 ? "🔇" : ""].filter(Boolean).join(" ");
    return `<label><span>Siren Song</span><i><b style="width:${s.v}%;background:#b58cff"></b></i><em>${tags}</em></label>`;
  };
  const goal = () => (s.on ? (lockT > 0 ? "Calypso's chord sealed the doors. Stay and listen." : s.errand ? `Calypso's Song: bring ${nameOf(s.errand)} (${TARGETS[s.errand]}) into the song.` : s.postTask ? `Siren Encore #${(s.postDone || 0) + 1}: ${s.postTask.text}` : "You're humming Calypso's song. Go to Halcyon High.") : null);
  const memHtml = () => `<p class="muted">Calypso's Song: ${Math.round(s.v)}% · Enthralled: ${count()}/${total}${s.postDone ? ` · Encores: ${s.postDone}` : ""}</p>`;

  return { add, free, interact, target, update, steer, draw, overlay, bar, goal, memHtml, hijackBtns, onCombat, locked, silenced, puppet, lock, silence, summon, obey, errand, autoStep, steerDash, get on() { return s.on; }, get v() { return s.v; } };
}
