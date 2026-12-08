// Brand-new Town Square interactive features: Foxfire Dice Hall, Lantern Alchemy Bench, Rare Stamp Exchange, and Bell-Chime Rhythm Bench.
import { dayKey } from "./lifecore.js";

const STAMPS = [
  ["st_hollow", "Hollow Pine First Post", "🌲", "village", 45],
  ["st_brask", "Brask Three-Second Late", "🕰️", "clock", 55],
  ["st_saltwick", "Saltwick Foghorn", "⚓", "shore", 50],
  ["st_lake", "Overdue Reservoir Stamp", "📚", "lake", 60],
  ["st_oz", "Emerald City Seal", "💚", "oz", 75],
  ["st_blackwood", "1642 Charter Seal", "🕯️", "blackwood", 95],
  ["st_calypso", "Calypso Fourth Interval", "🐚", "calypso", 110],
  ["st_convergence", "Platform One Transfer", "🚂", "convergence", 120],
  ["st_sevenwindow", "Suite 7 Dawn Checkout", "🪟", "seven-window-hotel", 105],
  ["st_orchard", "Brass-Pear Blossom", "🍐", "clockwork-orchard", 100],
  ["st_inkembers", "Matchbook Proof #44", "🔥", "ink-embers", 115],
  ["st_orbittea", "Cirrus Jasmine Cup", "🍵", "orbiting-teashop", 125],
  ["st_siren", "Index of Yes Stamp", "🌊", "calypso-siren-archive", 140],
  ["st_intake", "Night Intake 4B", "🗝️", "night-intake", 130],
  ["st_amber", "Dry Afternoon Parasol", "☂️", "amber-teacup-club", 115],
  ["st_ninetail", "Nine-Tail Sovereign", "🦊", "peaks", 180],
];

const RECIPES = [
  { id: "alc_foxfire", name: "Foxfire Ember Tonic", icon: "🔥", need: { herb: 2, berry: 1 }, pay: 75, desc: "Warm berry-herb draught glowing faintly orange." },
  { id: "alc_seaglass", name: "Sea-Glass Clarity", icon: "🐚", need: { kelp: 2, shell: 1 }, pay: 85, desc: "Crisp saltwick infusion that steadies compass needles." },
  { id: "alc_honey", name: "Midnight Apiary Draught", icon: "🍯", need: { honey: 2, mushroom: 1 }, pay: 110, desc: "Sweet lantern-mushroom elixir brewed past curfew." },
  { id: "alc_frost", name: "High-Post Frost Brew", icon: "❄️", need: { quartz: 1, herb: 2 }, pay: 140, desc: "Chilled mountain quartz tonic for steep climbs." },
  { id: "alc_pearl", name: "Moonwake Pearl Elixir", icon: "🫧", need: { pearl: 1, lily: 1 }, pay: 210, desc: "Luminous reservoir-and-tidewater philter." },
  { id: "alc_sovereign", name: "Nine-Tail Ambrosia", icon: "👑", need: { gold: 1, emerald: 1, honey: 1 }, pay: 420, desc: "Gilded sovereign brew prized by guild masters." },
];

const CHIME_NOTES = [
  { id: 0, label: "C4", f: 261.63, c: "#ff8a5a" },
  { id: 1, label: "D4", f: 293.66, c: "#ffd84d" },
  { id: 2, label: "E4", f: 329.63, c: "#7dff8a" },
  { id: 3, label: "G4", f: 392.00, c: "#6cc8ff" },
  { id: 4, label: "A4", f: 440.00, c: "#d48cff" },
];

export function createTownFeatures(o) {
  const { s, panel, toast, ping, save, hud, esc, st, extras } = o;
  const tf = (st.features ||= {
    diceWins: 0,
    diceStreak: 0,
    brewed: 0,
    stamps: {},
    stampSets: 0,
    chimeBest: 0,
    chimeDay: "",
    chimeBonus: 0,
  });
  const bag = () => extras.state.bag;

  const scoreDice = (d) => {
    const a = [...d].sort((x, y) => x - y);
    if (a[0] === a[1] && a[1] === a[2]) return { rank: 4, name: `Triple ${a[0]}s!`, val: 300 + a[0] * 10 };
    if (a[0] + 1 === a[1] && a[1] + 1 === a[2]) return { rank: 3, name: `Straight ${a.join("-")}`, val: 200 + a[2] };
    if (a[0] === a[1] || a[1] === a[2]) return { rank: 2, name: `Pair + ${a[0] + a[1] + a[2]}`, val: 100 + (a[0] === a[1] ? a[0] : a[1]) * 10 + a[0] + a[1] + a[2] };
    return { rank: 1, name: `Sum ${a[0] + a[1] + a[2]}`, val: a[0] + a[1] + a[2] };
  };

  function diceHall() {
    let bet = 25, mine = null, foe = null, held = [false, false, false], phase = "bet", msg = "Place a wager and roll three foxfire dice against the House.";
    const r6 = () => 1 + Math.floor(Math.random() * 6);
    const draw = () => {
      const mRes = mine ? scoreDice(mine) : null, fRes = foe ? scoreDice(foe) : null;
      panel(`Foxfire Dice Hall · ${s.mon} mon`, `<p class="muted">${esc(msg)}</p>
        <div class="rx-top"><div><strong>${tf.diceWins}</strong><small>Wins</small></div><div><strong>${tf.diceStreak}</strong><small>Streak</small></div><div><strong>${bet} mon</strong><small>Wager</small></div></div>
        <div class="px-row" style="margin:8px 0">${[25, 75, 200].map((v) => `<button type="button" class="chip${bet === v ? " on" : ""}" data-bet="${v}" ${phase !== "bet" ? "disabled" : ""}>${v} mon</button>`).join("")}</div>
        ${mine ? `<div class="by-list">
          <div><i>🦊</i><span><strong>Your Roll: ${mine.map((n, i) => `<button type="button" class="btn btn-sm${held[i] ? " btn-accent" : ""}" data-hold="${i}" ${phase === "reroll" ? "" : "disabled"}>${n}${held[i] ? " 🔒" : ""}</button>`).join(" ")}</strong><small>${esc(mRes.name)}</small></span></div>
          <div><i>🎭</i><span><strong>House Roll: ${foe.join(" · ")}</strong><small>${esc(fRes.name)}</small></span></div>
        </div>` : ""}
        <div class="px-row" style="margin-top:10px">
          ${phase === "bet" ? `<button type="button" class="btn btn-accent" id="tf-roll" ${s.mon < bet ? "disabled" : ""}>Roll Dice (${bet} mon)</button>`
            : phase === "reroll" ? `<button type="button" class="btn btn-accent" id="tf-reroll">Reroll Unlocked</button><button type="button" class="btn" id="tf-stand">Stand & Resolve</button>`
            : `<button type="button" class="btn btn-accent" id="tf-again">Play Again</button>`}
        </div>`, (e) => {
        e.querySelectorAll("[data-bet]").forEach((b) => (b.onclick = () => { bet = +b.dataset.bet; draw(); }));
        e.querySelectorAll("[data-hold]").forEach((b) => (b.onclick = () => { const i = +b.dataset.hold; held[i] = !held[i]; ping("blip"); draw(); }));
        const rollB = e.querySelector("#tf-roll");
        if (rollB) rollB.onclick = () => {
          if (s.mon < bet) return;
          s.mon -= bet; mine = [r6(), r6(), r6()]; foe = [r6(), r6(), r6()]; held = [false, false, false];
          phase = "reroll"; msg = "Click any die to lock it, then Reroll Unlocked or Stand.";
          ping("choice"); hud(); save(); draw();
        };
        const resolve = () => {
          const mR = scoreDice(mine), fR = scoreDice(foe);
          phase = "done";
          if (mR.val > fR.val) {
            tf.diceWins++; tf.diceStreak++;
            const bonus = tf.diceStreak >= 3 ? Math.round(bet * 0.25) : 0;
            const win = bet * 2 + bonus;
            s.mon += win; msg = `You won +${win} mon! (${mR.name} beats ${fR.name})`; ping("done");
          } else if (mR.val === fR.val) {
            s.mon += bet; msg = `Push! ${bet} mon returned (${mR.name}).`; ping("blip");
          } else {
            tf.diceStreak = 0; msg = `House wins (${fR.name} beats ${mR.name}).`; ping("close");
          }
          hud(); save(); draw();
        };
        const rr = e.querySelector("#tf-reroll");
        if (rr) rr.onclick = () => { mine = mine.map((v, i) => (held[i] ? v : r6())); resolve(); };
        const stB = e.querySelector("#tf-stand");
        if (stB) stB.onclick = resolve;
        const ag = e.querySelector("#tf-again");
        if (ag) ag.onclick = () => { mine = null; foe = null; phase = "bet"; msg = "Place a wager and roll three foxfire dice."; draw(); };
      });
    };
    draw();
  }

  function alchemyBench() {
    const canBrew = (r) => Object.entries(r.need).every(([k, n]) => (bag()[k] || 0) >= n);
    panel("Lantern Alchemy Workbench", `<p class="muted">Brew forage items into luminous tonics for immediate mon payouts. Total brewed: ${tf.brewed}.</p>
      <div class="se-mkt">${RECIPES.map((r) => {
        const ok = canBrew(r);
        const ing = Object.entries(r.need).map(([k, n]) => `${k} ${bag()[k] || 0}/${n}`).join(", ");
        return `<div class="se-good"><span><strong>${r.icon} ${esc(r.name)}</strong><small>${esc(r.desc)} · Needs: ${esc(ing)}</small></span><button type="button" class="btn ${ok ? "btn-accent" : ""}" data-brew="${r.id}" ${ok ? "" : "disabled"}>Brew · +${r.pay} mon</button></div>`;
      }).join("")}</div>`, (e) => {
      e.querySelectorAll("[data-brew]").forEach((b) => (b.onclick = () => {
        const r = RECIPES.find((x) => x.id === b.dataset.brew);
        if (!r || !canBrew(r)) return;
        for (const [k, n] of Object.entries(r.need)) bag()[k] -= n;
        s.mon += r.pay; tf.brewed++;
        ping("done"); toast(`Brewed ${r.name}! +${r.pay} mon`);
        hud(); save(); alchemyBench();
      }));
    });
  }

  function stampExchange() {
    const owned = Object.keys(tf.stamps).length;
    const unowned = STAMPS.filter((x) => !tf.stamps[x[0]]);
    panel(`Midnight Stamp Exchange · ${owned}/${STAMPS.length}`, `<p class="muted">Open waxed stamp packets (60 mon) to collect postmarks from across Kitsune World. Duplicate stamps refund 35 mon; finishing all ${STAMPS.length} awards 1,200 mon.</p>
      <div class="px-row" style="margin-bottom:9px"><button type="button" class="btn btn-accent" id="tf-pack" ${s.mon < 60 ? "disabled" : ""}>Open Stamp Packet (60 mon)</button>${owned >= STAMPS.length && !tf.stampSets ? `<button type="button" class="btn btn-accent" id="tf-set">Claim Complete Album (+1,200 mon)</button>` : ""}</div>
      <div class="px-museum">${STAMPS.map(([id, name, icon]) => `<div class="${tf.stamps[id] ? "on" : ""}"><b>${tf.stamps[id] ? icon : "?"}</b><strong>${tf.stamps[id] ? esc(name) : "Uncollected"}</strong><small>${tf.stamps[id] ? `×${tf.stamps[id]}` : "Packet"}</small></div>`).join("")}</div>`, (e) => {
      const pk = e.querySelector("#tf-pack");
      if (pk) pk.onclick = () => {
        if (s.mon < 60) return;
        s.mon -= 60;
        const pool = unowned.length && Math.random() < 0.72 ? unowned : STAMPS;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        const isNew = !tf.stamps[pick[0]];
        tf.stamps[pick[0]] = (tf.stamps[pick[0]] || 0) + 1;
        if (!isNew) { s.mon += 35; toast(`Duplicate ${pick[1]}! +35 mon exchange credit.`); ping("blip"); }
        else { toast(`New Stamp: ${pick[2]} ${pick[1]}!`); ping("done"); }
        hud(); save(); stampExchange();
      };
      const stB = e.querySelector("#tf-set");
      if (stB) stB.onclick = () => {
        if (owned < STAMPS.length || tf.stampSets) return;
        tf.stampSets = 1; s.mon += 1200;
        ping("done"); toast("Complete Stamp Album Bonus! +1,200 mon!");
        hud(); save(); stampExchange();
      };
    });
  }

  let audio = null;
  const playTone = (f) => { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); const o = audio.createOscillator(), g = audio.createGain(); o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(0.08, audio.currentTime); g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.28); o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + 0.3); } catch {} };

  function chimeBench() {
    let seq = [], idx = 0, playing = false, status = "Press Start Round to hear the brass bell pattern.";
    const draw = () => {
      panel(`Bell-Chime Rhythm Bench · Best ${tf.chimeBest}`, `<p class="muted">${esc(status)}</p>
        <div class="px-row" style="margin:10px 0">${CHIME_NOTES.map((n) => `<button type="button" class="btn" style="border-color:${n.c};min-width:56px" data-note="${n.id}" ${playing || !seq.length ? "disabled" : ""}>🔔 ${n.label}</button>`).join("")}</div>
        <div class="px-row"><button type="button" class="btn btn-accent" id="tf-chime-go" ${playing ? "disabled" : ""}>${seq.length ? "Restart Pattern" : "Start Round"}</button></div>`, (e) => {
        const go = e.querySelector("#tf-chime-go");
        if (go) go.onclick = () => {
          seq = Array.from({ length: 4 }, () => Math.floor(Math.random() * CHIME_NOTES.length));
          idx = 0; playing = true; status = "Listen carefully…"; draw();
          seq.forEach((nid, step) => {
            setTimeout(() => {
              playTone(CHIME_NOTES[nid].f);
              if (step === seq.length - 1) setTimeout(() => { playing = false; status = `Repeat the ${seq.length}-bell melody!`; draw(); }, 340);
            }, 380 * (step + 1));
          });
        };
        e.querySelectorAll("[data-note]").forEach((b) => (b.onclick = () => {
          if (playing || !seq.length) return;
          const id = +b.dataset.note;
          playTone(CHIME_NOTES[id].f);
          if (id === seq[idx]) {
            idx++;
            if (idx >= seq.length) {
              const pay = 30 + seq.length * 15;
              s.mon += pay;
              tf.chimeBest = Math.max(tf.chimeBest, seq.length);
              if (tf.chimeDay !== dayKey()) { tf.chimeDay = dayKey(); tf.chimeBonus = 0; }
              tf.chimeBonus++;
              status = `Perfect! +${pay} mon. Extending to ${seq.length + 1} notes…`;
              seq.push(Math.floor(Math.random() * CHIME_NOTES.length));
              idx = 0; playing = true; ping("done"); hud(); save(); draw();
              seq.forEach((nid, step) => {
                setTimeout(() => {
                  playTone(CHIME_NOTES[nid].f);
                  if (step === seq.length - 1) setTimeout(() => { playing = false; status = `Repeat the ${seq.length}-bell melody!`; draw(); }, 340);
                }, 380 * (step + 1));
              });
            }
          } else {
            status = `Wrong bell! Reached ${seq.length - 1} notes. Press Start Round to try again.`;
            seq = []; idx = 0; ping("close"); draw();
          }
        }));
      });
    };
    draw();
  }

  return { diceHall, alchemyBench, stampExchange, chimeBench, state: tf };
}
