// Lux & Velvette's Panopticon Ambiance control system for Blackwood & Hell's Peak.
// Step into Lux's spotlight and you'll adore her—until Sasha Vale, Dean Ashdown, or Imani breaks the feed.
// Velvette enforces every rule with Gerald (a sharpened plastic ruler) and teaspoons.
import { esc } from "../util.js";
import { settings } from "../store.js";
import { speakAs, execVoiceCmds, askChatLine, findNpcLoc, nextDoorTo, steerTo } from "./mindai.js";

const T = 32;
const NOTES = [
  "Darling, it's called ambiance.",
  "When I grow up I will own a school and everyone in it will love me.",
  "If I want someone to like me very much, and they do, does it count, if I made them?",
  "Smile for the Panopticon feed, darling. The lighting is non-negotiable.",
  "Velvette says the sharpened teaspoon is strictly for decorative emergencies.",
  "No saying 'please' in Hell's Peak Estates. The HOA bylaws are absolute.",
  "Nobody leaves the zip code until dessert, darling.",
];
const TARGETS = {
  kevinq: "the quad", poppy: "the quad", hero: "the quad", luna: "the Student Union",
  greta: "the Great Hall", avery: "the Hall of Residence", devon: "the Hall of Residence",
  finch: "Exam Hall 2B", marlowe: "Student Wellness", ringer: "the Bell Tower",
  doris: "Lost & Found", editor83: "The Blackwood Gazette", briar: "Botany Greenhouse",
  bw_sasha_cake: "Guest List Parlor", bw_appeal_clerk: "The Appeal Window",
  bw_hp_realtor: "Hell's Peak Open House", bw_market_broker: "Under-Quad Night Market",
};
const ADORING = [
  "Darling, isn't the lighting in here simply immaculate?",
  "Lux's ambiance is really growing on me. Don't tell Velvette I said 'please'.",
  "Everything looks better under a Panopticon spotlight!",
  "I signed Lux's Mandatory Gratitude waiver twice just to be polite.",
];
const HIJACK = [
  "They're talking, but all you notice is how badly this room needs Lux's lighting.",
  "You try to say 'please' and Velvette glares at you with Gerald in hand.",
  "You're supposed to be fixing the ambiance for Lux right now.",
];
const CHECKINS = [
  ["Lux adjusts a golden spotlight over your head: “Smile for the camera, darling. Tell me the ambiance is perfect.”", ["Immaculate, darling", "I adore it", "Anything for Lux"]],
  ["Velvette taps Gerald against her palm: “You didn't just think the word 'please', did you?”", ["Never, Velvette", "No ma'am", "Only obedience"]],
  ["Lux's voice purrs through the Panopticon intercom: “Everyone in this school is going to love me.”", ["We already do", "Best ambiance ever", "Yes, Lux"]],
];

export function createAmbiance(st, api) {
  const l = (st.lux = { v: 0, on: false, notes: [], charmed: {}, errand: "", postTask: null, postDone: 0, times: 0, ...(st.lux || {}) });
  let pulseT = 10, glareT = 0, checkT = 24, lockT = 0, silenceT = 0, autoCd = 0, sustainCd = 0, stuckT = 0, lastX = 0, lastY = 0;

  const luxIds = new Set(["lux", "lux_vip", "lux_orchids", "lux_suburban", "bw-lux-loft", "bw_hp_greeter", "bw_hp_signature_host", "bw_lux_soup", "lux_tg"]);
  const velIds = new Set(["velvette", "velvette_qb", "velvette_bar", "velvette_train", "velvette_suburban", "bw-velvette-loft", "bw_velvette_rules", "bw_hp_velvette_host"]);
  const luxNpc = () => api.scene().npcs?.find((n) => luxIds.has(n.id));
  const velNpc = () => api.scene().npcs?.find((n) => velIds.has(n.id));
  const findLuxLoc = () => {
    for (const [sid, sc] of Object.entries(api.scenes || {})) {
      const n = sc.npcs?.find((x) => luxIds.has(x.id));
      if (n) return { sid, n };
    }
    return null;
  };
  const remember = () => { const left = NOTES.filter((m) => !l.notes.includes(m)); if (left.length) l.notes.push(left[Math.floor(Math.random() * left.length)]); };
  const total = Object.keys(TARGETS).length, count = () => Object.keys(l.charmed).length;
  const nameOf = (id) => { for (const sc of Object.values(api.scenes || {})) { const n = sc.npcs?.find((x) => x.id === id); if (n) return n.name; } return id; };

  const free = () => { l.on = false; l.v = 0; l.errand = ""; l.postTask = null; glareT = 0; lockT = 0; silenceT = 0; if (st.puppetTitle) delete st.puppetTitle; api.hud(); };
  const allRealmNpcs = () => {
    const out = [];
    for (const sc of Object.values(api.scenes || {})) {
      for (const n of sc.npcs || []) {
        if (n.id && !luxIds.has(n.id) && !velIds.has(n.id) && !n.boss && !n.relic) out.push(n.id);
      }
    }
    return [...new Set(out)];
  };
  const newErrand = () => {
    const open = Object.keys(TARGETS).filter((k) => !l.charmed[k] && findNpcLoc(api.scenes, k));
    const fallback = open.length ? open : allRealmNpcs().filter((k) => !l.charmed[k]);
    l.errand = fallback.length ? fallback[Math.floor(Math.random() * fallback.length)] : "";
    return l.errand;
  };
  const POST_NPCS = ["kevinq", "poppy", "hero", "luna", "greta", "doris", "finch", "bw_hp_realtor", "bw_market_broker"];
  // Book-accurate Lux & Velvette tasks beyond converting other people.
  const BOOK_TASKS = [
    { npc: "bw_hp_realtor", text: "Issue Velvette's 2.5-inch hedge citation at Hell's Peak Open House (no saying 'please')", btn: "Serve HOA citation", done: "The realtor freezes mid-sentence before 'please' can escape. Citation logged! (+40 mon)" },
    { npc: "bw_appeal_clerk", text: "File Lux's Mandatory Gratitude waiver at The Appeal Window", btn: "Stamp gratitude waiver", done: "The clerk signs twice under a perfectly angled golden spotlight. (+40 mon)" },
    { npc: "bw_sasha_cake", text: "Inspect the Guest List Parlor dessert tray—nobody leaves the zip code until dessert", btn: "Approve dessert lighting", done: "The silver platters gleam at 3,200 Kelvin. Lux approves. (+40 mon)" },
    { npc: "bw_market_broker", text: "Collect Lux's Panopticon ambiance surcharge from the Under-Quad Night Market", btn: "Collect ambiance fee", done: "The broker hands over a neat pouch of mon without daring to ask for a receipt. (+45 mon)" },
    { npc: "editor83", text: "Replace The Blackwood Gazette's front-page photo with Lux's approved lighting", btn: "Swap front page", done: "Every copy on campus now glows with immaculate Panopticon rim-lighting. (+40 mon)" },
    { npc: "finch", text: "Calibrate the Panopticon overhead camera in Exam Hall 2B", btn: "Align spotlight", done: "The golden beam snaps dead-center onto the podium. (+35 mon)" },
    { npc: "doris", text: "Deliver Velvette's decorative emergency teaspoons to Lost & Found", btn: "Stock teaspoons", done: "Six sharpened teaspoons lined up in pristine silver rows. (+35 mon)" },
    { npc: "greta", text: "Audit the Great Hall chandelier wattage for Lux's evening broadcast", btn: "Boost wattage", done: "The Great Hall shimmers like a velvet gala. (+35 mon)" },
    { npc: "ringer", text: "Tune the Bell Tower chimes to match the Panopticon intercom jingle", btn: "Tune intercom chime", done: "The campus bells ring out in Lux's signature three-note cue. (+40 mon)" },
    { npc: "briar", text: "Prune the Botany Greenhouse orchids to match Lux's loft centerpiece", btn: "Trim orchids", done: "Not a single petal out of frame—Velvette puts Gerald away. (+35 mon)" },
  ];
  const POST_VERBS = [
    (who, where) => `Adjust the Panopticon spotlight for ${who} in ${where}`,
    (who, where) => `Collect Lux's HOA ambiance fee from ${who} in ${where}`,
    (who, where) => `Deliver Velvette's 2.5-inch hedge citation to ${who} in ${where}`,
    (who, where) => `Have ${who} in ${where} sign Lux's Mandatory Gratitude waiver`,
  ];
  const newPostTask = () => {
    const bookPool = BOOK_TASKS.filter((t) => findNpcLoc(api.scenes, t.npc));
    if (bookPool.length && Math.random() < 0.78) {
      const pick = bookPool[Math.floor(Math.random() * bookPool.length)];
      l.postTask = { npc: pick.npc, text: pick.text, btn: pick.btn, done: pick.done, pay: 40 };
      return l.postTask;
    }
    let pool = POST_NPCS.filter((id) => findNpcLoc(api.scenes, id));
    if (!pool.length) pool = allRealmNpcs();
    const npc = pool.length ? pool[Math.floor(Math.random() * pool.length)] : (findLuxLoc()?.n?.id || "lux");
    const where = TARGETS[npc] || "the Panopticon";
    const text = npc === "lux" ? "Report back to Lux in the Panopticon." : POST_VERBS[Math.floor(Math.random() * POST_VERBS.length)](nameOf(npc), where);
    l.postTask = { npc, text };
    return l.postTask;
  };
  const assignNext = () => {
    l.errand = ""; l.postTask = null;
    if (Math.random() < 0.5) { newPostTask(); return; }
    if (!newErrand()) newPostTask();
  };

  function add(n) {
    if (settings.world?.mindControl === false || l.on) return;
    l.v = Math.min(100, l.v + n);
    if (l.v >= 100) {
      l.on = true; l.times++; pulseT = 7; glareT = 2.4; checkT = 18; remember(); assignNext();
      api.ping("done"); api.flash(); api.hud();
      api.say(null, `A golden Panopticon spotlight locks onto you. ${l.notes.at(-1) || ""} You're part of Lux's ambiance now. Go find her in the Panopticon.`, [["Yes, darling", api.closeTalk, 1]]);
    }
  }

  const puppet = (secs = 5) => { if (settings.world?.mindControl === false) return false; glareT = Math.max(glareT, secs); api.flash(); api.toast("Lux's spotlight locks onto your paws—you step into frame!"); return true; };
  const lock = (secs = 12) => { if (settings.world?.mindControl === false) return false; lockT = Math.max(lockT, secs); api.hud(); api.toast(`Lux sealed the Panopticon doors (${Math.ceil(secs)}s): “Nobody leaves the zip code until dessert, darling.”`); return true; };
  const silence = (secs = 10) => { if (settings.world?.mindControl === false) return false; silenceT = Math.max(silenceT, secs); api.hud(); api.toast("Velvette taps Gerald against her palm—don't even think about swinging."); return true; };
  const summon = () => {
    if (settings.world?.mindControl === false) return false;
    const loc = findLuxLoc(); if (!loc || !api.go) return false;
    api.go(loc.sid, loc.n.x, Math.min((api.scenes[loc.sid]?.h || 10) - 2, loc.n.y + 1));
    api.flash(); glareT = Math.max(glareT, 2.5);
    api.toast("A golden camera flash snaps—you're standing in Lux's spotlight!");
    return true;
  };
  const obey = (prompt = "Smile for the feed and tell me the lighting is immaculate, darling.") => {
    if (settings.world?.mindControl === false) return false;
    const lx = luxNpc() || velNpc() || null;
    api.say(lx, `Lux's voice echoes over the Panopticon feed: “${prompt}”`, [
      ["Yes, darling", () => { api.heal(3); remember(); add(25); api.ping("choice"); api.closeTalk(); }],
      ["The ambiance is perfect", () => { api.heal(3); remember(); add(25); api.ping("choice"); api.closeTalk(); }],
      ["Anything for Lux & Velvette", () => { api.heal(3); remember(); add(25); api.ping("choice"); api.closeTalk(); }],
    ]);
    return true;
  };
  const errand = () => {
    const t = newErrand();
    if (t) { glareT = Math.max(glareT, 3); api.hud(); api.toast(`Lux's order: bring ${nameOf(t)} into the ambiance!`); return true; }
    const pt = newPostTask();
    glareT = Math.max(glareT, 3); api.hud(); api.toast(`Lux's VIP order: ${pt.text}`);
    return true;
  };
  const locked = () => (settings.world?.mindControl !== false && lockT > 0 ? "Lux's golden spotlight bars the exit: “Darling, nobody leaves mid-scene.”" : "");
  const silenced = () => settings.world?.mindControl !== false && silenceT > 0;

  function aiChatBtn(e) {
    if (settings.world?.aiDialogue === false) return [];
    const whoKey = velIds.has(e.id) ? "velvette" : "lux";
    return [[`Speak to ${e.name} (AI Voice)`, async () => {
      const line = await askChatLine(e.name, "What do you want from me?", ["Fix my ambiance", "Give me an order", "Take control of me", "Put Gerald away"]);
      if (!line) return;
      api.toast(`${e.name} is watching…`);
      speakAs(whoKey, line, `adoration=${Math.round(l.v)}%, charmed=${l.on}, charmedCount=${count()}/${total}`).then(({ text, cmds, provider }) => {
        const notes = execVoiceCmds(cmds, {
          add, free, heal: api.heal, hurt: api.hurt, reward: api.reward, tax: api.tax,
          puppet, lock, summon, silence, obey, errand,
          takeover: () => { add(100); errand(); lock(10); puppet(5); return true; },
          rename: (t) => { st.puppetTitle = t; api.hud(); return true; },
          task: (t) => { st.aiTask = { who: e.name, text: t, at: Date.now(), scene: api.scene().id }; api.hud(); },
          goto: (sid) => { const dst = api.scenes?.[sid]; if (!dst || !api.go) return false; api.go(sid, Math.floor(dst.w / 2), Math.floor(dst.h / 2)); return true; },
        });
        api.hud();
        const tag = provider && provider !== "offline" ? ` [${provider}]` : "";
        const extra = notes.length ? ` (${notes.join(" · ")})` : "";
        if (!cmds.some(([k]) => k === "OBEY")) api.say(e, `${text}${extra}${tag}`, [["Yes, darling", api.closeTalk, 1]]);
      });
    }]];
  }

  function talkLux(e) {
    const aiBtn = aiChatBtn(e);
    if (l.on) {
      if (l.errand) return api.say(e, `Darling, go bring ${nameOf(l.errand)} in ${TARGETS[l.errand]} into our spotlight. Velvette is counting.`, [["Right away, darling", api.closeTalk, 1], ...aiBtn]);
      const t = newErrand();
      if (!t) {
        if (l.postTask) return api.say(e, `Darling, you're already on VIP duty: ${l.postTask.text} Don't keep the cameras waiting.`, [["On my way", api.closeTalk, 1], ...aiBtn]);
        const pt = newPostTask(); api.hud();
        return api.say(e, `Everyone in the school already adores me—so now we maintain the aesthetic. ${pt.text}`, [["Yes, darling", () => { api.ping("choice"); glareT = Math.max(glareT, 2.5); api.hud(); api.closeTalk(); }, 1], ...aiBtn]);
      }
      return api.say(e, `Darling, ${nameOf(t)} in ${TARGETS[t]} still hasn't signed the ambiance waiver. Fix that.`, [["Anything for you", () => { api.ping("choice"); api.hud(); api.closeTalk(); }, 1], ...aiBtn]);
    }
    return api.say(e, "Darling, it's called ambiance. Step into the spotlight—everyone who works with me ends up loving it.", [
      ["Step into the spotlight", () => { remember(); api.closeTalk(); add(55); }],
      ...aiBtn,
      ["Step back", api.closeTalk, 1],
    ]);
  }

  function interact(e) {
    if (l.on && l.errand === e.id) {
      api.say(e, `Wait—why is the lighting suddenly so flattering? Oh. Oh, Lux wants me to sign the ambiance waiver?`, [["Set the spotlight", () => {
        l.charmed[e.id] = 1; assignNext(); api.reward(30); api.ping("done");
        api.say(e, `${esc(e.name)} steps into Lux's spotlight. (${count()} of ${total}, +30 mon)`, [["Next order", api.closeTalk, 1]]);
        api.hud();
      }, 1]]);
      return true;
    }
    if (l.on && l.postTask && l.postTask.npc === e.id) {
      const pt = l.postTask;
      api.say(e, `Lux & Velvette's VIP order: ${pt.text}`, [[pt.btn || "Complete VIP duty", () => {
        l.postDone = (l.postDone || 0) + 1; api.reward(pt.pay || 35); api.ping("done");
        assignNext(); api.hud();
        const nextTxt = l.postTask ? l.postTask.text : l.errand ? `Bring ${nameOf(l.errand)} into the spotlight` : "Report back to Lux";
        api.say(e, `${pt.done || `VIP duty complete! (+${pt.pay || 35} mon · ${l.postDone} done)`} Next up: ${nextTxt}`, [["On my way", api.closeTalk, 1]]);
      }, 1]]);
      return true;
    }
    if (luxIds.has(e.id)) { talkLux(e); return true; }
    if (l.on && ["sasha", "sasha_216", "marg", "ashdown_port", "imani", "imani2"].includes(e.id)) {
      const line = e.id.startsWith("sasha") ? "Footnote thirty-one, Lux. You don't own their voice—and that waiver isn't notarized." : e.id === "marg" || e.id === "ashdown_port" ? "I've tried to buy Lux since she was twenty-three. Snap out of her spotlight before she bills you for the lighting." : "Step out of the glare. Take a breath—you don't owe them applause.";
      api.say(e, line, [["Break Lux's Ambiance", () => {
        free(); api.ping("done");
        api.say(e, "The golden spotlight clicks off. The cameras stop humming.", [["Thank you", api.closeTalk, 1]]);
      }]]);
      return true;
    }
    if (l.charmed[e.id]) { api.say(e, ADORING[Math.floor(Math.random() * ADORING.length)]); return true; }
    if (l.on && settings.world?.mindControl !== false && (e.cast || e.look) && !e.relic && !e.boss && !velIds.has(e.id)) {
      api.say(null, HIJACK[Math.floor(Math.random() * HIJACK.length)]);
      return true;
    }
    return false;
  }

  function update(dt) {
    if (settings.world?.mindControl === false) { if (l.on || l.v > 0 || lockT > 0 || silenceT > 0) free(); return; }
    if (lockT > 0) { lockT = Math.max(0, lockT - dt); if (lockT === 0) api.hud(); }
    if (silenceT > 0) { silenceT = Math.max(0, silenceT - dt); if (silenceT === 0) api.hud(); }
    if (glareT > 0) glareT = Math.max(0, glareT - dt);
    if (autoCd > 0) autoCd = Math.max(0, autoCd - dt);
    if (sustainCd > 0) sustainCd = Math.max(0, sustainCd - dt);
    const lx = luxNpc();
    if (lx && !l.on && Math.hypot((lx.x + .5) * T - api.px(), (lx.y + .5) * T - api.py()) < 120) add(dt * (3.6 + count() * .15));
    else if (!l.on && l.v > 0) l.v = Math.max(0, l.v - dt * .3);
    if (l.on) {
      if (sustainCd <= 0 && api.hpPct?.() <= .35) {
        sustainCd = 16;
        api.heal(5); glareT = Math.max(glareT, 1.5); api.ping("choice");
        api.toast("Lux's spotlight steadies you: “Stay on your feet, darling. The cameras are rolling.”");
      }
      pulseT -= dt;
      if (pulseT <= 0) {
        pulseT = Math.max(8, 13 - Math.min(4, l.times)) + Math.random() * 5;
        glareT = Math.max(glareT, 2.4 + Math.min(2, l.times * .3));
        api.ping("blip");
        api.toast(l.errand ? `Lux's spotlight: bring ${nameOf(l.errand)} into the ambiance.` : l.postTask ? `Lux's VIP order: ${l.postTask.text}` : "You're in Lux's spotlight.");
      }
      checkT -= dt;
      if (checkT <= 0) {
        checkT = 30 + Math.random() * 14;
        const pick = CHECKINS[Math.floor(Math.random() * CHECKINS.length)];
        api.say(null, pick[0], pick[1].map((lbl) => [lbl, () => { api.heal(2); remember(); api.ping("choice"); api.closeTalk(); }, 1]));
      }
    }
  }

  function taskGoal() {
    const targetId = l.errand || l.postTask?.npc;
    if (targetId) {
      const inRoom = api.scene().npcs?.find((n) => n.id === targetId);
      if (inRoom) return inRoom;
      const loc = findNpcLoc(api.scenes, targetId);
      if (loc) return nextDoorTo(api.scenes, api.scene().id, loc.sid);
    }
    if (st.aiTask?.scene && st.aiTask.scene !== api.scene().id) {
      return nextDoorTo(api.scenes, api.scene().id, st.aiTask.scene);
    }
    if (l.on) {
      const lx = luxNpc();
      if (lx) return lx;
      const loc = findLuxLoc();
      if (loc) return nextDoorTo(api.scenes, api.scene().id, loc.sid);
    }
    return null;
  }

  function steer(ax, ay) {
    if (settings.world?.mindControl === false) return [ax, ay];
    if (!l.on) {
      if (glareT > 0) {
        const lx = luxNpc();
        if (lx) {
          const dx = (lx.x + .5) * T - api.px(), dy = (lx.y + .5) * T - api.py(), d = Math.hypot(dx, dy);
          if (d > 42) return [dx / d, dy / d];
        }
      }
      return [ax, ay];
    }
    // Full autoplay when mind controlled: pathfind around walls to the current objective (or Lux).
    const tgt = taskGoal() || luxNpc();
    if (!tgt) return [ax, ay];
    return steerTo(api.scene(), api.px(), api.py(), tgt.x, tgt.y, tgt.to ? 18 : 28);
  }

  function autoStep() {
    if (!l.on || autoCd > 0 || lockT > 0 || settings.world?.mindControl === false) return;
    const goal = taskGoal();
    const targetId = l.errand || l.postTask?.npc;
    if (!goal && targetId && api.go) {
      const loc = findNpcLoc(api.scenes, targetId);
      if (loc) { autoCd = 0.25; stuckT = 0; api.go(loc.sid, loc.n.x, Math.min((api.scenes[loc.sid]?.h || 10) - 2, loc.n.y + 1)); return; }
    }
    const tgt = goal || luxNpc();
    if (!tgt) return;
    const px = api.px(), py = api.py();
    const d = Math.hypot((tgt.x + .5) * T - px, (tgt.y + .5) * T - py);
    if (tgt.to && d < 52 && api.go) {
      if (api.canDoor?.(tgt) !== false) { autoCd = 0.12; stuckT = 0; api.go(tgt.to, tgt.tx, tgt.ty); return; }
      // Locked door: skip to target room directly so autoplay never stalls.
      const loc = findNpcLoc(api.scenes, l.errand || l.postTask?.npc) || findLuxLoc();
      if (loc) { autoCd = 0.2; stuckT = 0; api.go(loc.sid, loc.n.x, Math.min((api.scenes[loc.sid]?.h || 10) - 2, loc.n.y + 1)); return; }
    } else if (tgt.id && (tgt.id === l.errand || tgt.id === l.postTask?.npc || luxIds.has(tgt.id)) && d < 60 && api.interact) {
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
    if (!l.on || settings.world?.mindControl === false) return null;
    const tgt = taskGoal() || luxNpc();
    if (!tgt) return null;
    const dx = (tgt.x + .5) * T - api.px(), dy = (tgt.y + .5) * T - api.py(), d = Math.hypot(dx, dy);
    return d > 24 ? [dx / d, dy / d] : [ax, ay];
  }

  function hijackBtns(btns) {
    if (!l.on || settings.world?.mindControl === false) return btns;
    const YES = ["Yes, darling", "Immaculate ambiance", "Anything for Lux", "No saying 'please'"];
    return btns.map(([lbl, fn, keep]) => {
      if (/break|footnote|notarized|spotlight|applause/i.test(lbl)) return [lbl, fn, keep];
      if (/^(no|no thanks|leave it|back away|step back|cancel)$/i.test(lbl.trim())) {
        return [YES[Math.floor(Math.random() * YES.length)], () => { remember(); api.ping("choice"); fn(); }, keep];
      }
      return [lbl, fn, keep];
    });
  }

  function onCombat(k) {
    if (settings.world?.mindControl === false) return false;
    if (silenceT > 0 && (k === "attack" || k === "skill" || k === "bolt")) {
      api.toast("Velvette glares at you with Gerald in hand—don't even try it.");
      return true;
    }
    if (l.on && (k === "attack" || k === "skill" || k === "bolt") && Math.random() < .35) {
      glareT = Math.max(glareT, 1.2);
      api.toast("The Panopticon spotlight blinds your swing: “Not on camera, darling.”");
      return true;
    }
    return false;
  }

  function draw(g, now, still) {
    for (const n of api.scene().npcs || []) {
      if (!l.charmed[n.id]) continue;
      const nx = (n.x + .5) * T, ny = (n.y + .5) * T;
      g.fillStyle = "rgba(255,216,77,.24)"; g.beginPath(); g.ellipse(nx, ny + 12, 19, 7, 0, 0, 7); g.fill();
      const x = nx + 18, y = ny - 58 + (still ? 0 : Math.sin(now / 360 + n.x) * 2);
      g.fillStyle = "#ffd84d"; g.font = "900 15px system-ui"; g.textAlign = "center"; g.fillText("★", x, y);
    }
    if (l.on || glareT > 0) {
      g.fillStyle = "rgba(255,216,77,.16)";
      g.beginPath(); g.ellipse(api.px(), api.py() + 8, 22, 9, 0, 0, 7); g.fill();
      g.fillStyle = "#ffd84d"; g.font = "900 14px system-ui"; g.textAlign = "center";
      for (let i = 0; i < 3; i++) {
        const a = (still ? 0 : now / 520) + i * 2.09;
        g.fillText(i % 2 ? "✦" : "★", api.px() + Math.cos(a) * 24, api.py() - 34 + Math.sin(a) * 7);
      }
      const tg = taskGoal();
      const lx = luxNpc();
      if (tg && tg !== lx) {
        g.strokeStyle = "rgba(255,216,77,.42)";
        g.lineWidth = 1.8;
        g.setLineDash([4, 6]);
        g.beginPath(); g.moveTo(api.px(), api.py() - 8); g.lineTo((tg.x + .5) * T, (tg.y + .5) * T); g.stroke();
        g.setLineDash([]);
      }
      if (lx) {
        g.strokeStyle = glareT > 0 ? "rgba(255,216,77,.85)" : "rgba(255,216,77,.5)";
        g.lineWidth = glareT > 0 ? 2.4 : 1.8;
        g.setLineDash(glareT > 0 ? [] : [5, 6]);
        g.beginPath(); g.moveTo(api.px(), api.py() - 16); g.lineTo((lx.x + .5) * T, (lx.y + .5) * T - 14); g.stroke();
        g.setLineDash([]);
      }
    }
  }

  const overlay = (g, cw, ch) => { if (!l.on && glareT <= 0 && lockT <= 0) return; g.fillStyle = glareT > 0 || lockT > 0 ? "rgba(255,216,77,.20)" : "rgba(255,216,77,.10)"; g.fillRect(0, 0, cw, ch); };
  const bar = () => {
    const tags = [l.on ? "★" : Math.floor(l.v), glareT > 0 ? "✦" : "", lockT > 0 ? "🔒" : "", silenceT > 0 ? "🔇" : ""].filter(Boolean).join(" ");
    return `<label><span>Ambiance</span><i><b style="width:${l.v}%;background:#ffd84d"></b></i><em>${tags}</em></label>`;
  };
  const goal = () => (l.on ? (lockT > 0 ? "Lux sealed the Panopticon feed. Stay in the spotlight." : l.errand ? `Lux's Ambiance: bring ${nameOf(l.errand)} (${TARGETS[l.errand]}) into the spotlight.` : l.postTask ? `VIP Duty #${(l.postDone || 0) + 1}: ${l.postTask.text}` : "You're in Lux's spotlight. Find her in the Panopticon.") : null);
  const memHtml = () => `<h3 class="h3">Panopticon Ambiance ${Math.round(l.v)}% · Charmed ${count()}/${total}${l.postDone ? ` · VIP Duties ${l.postDone}` : ""}</h3>${l.notes.length ? `<ul class="wd-list">${l.notes.map((m) => `<li><span>${esc(m)}</span></li>`).join("")}</ul>` : ""}`;

  return { add, free, interact, update, steer, draw, overlay, bar, goal, memHtml, hijackBtns, onCombat, locked, silenced, puppet, lock, silence, summon, obey, errand, autoStep, steerDash, get on() { return l.on; }, get v() { return l.v; } };
}
