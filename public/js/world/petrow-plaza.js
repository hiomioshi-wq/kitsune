// Pet Row Plaza Kiosks: Habitat Egg Incubator, Expedition Board, Daily Trivia, and Coat & Mood Studio.
import { esc, today } from "../util.js";
import { petSvg } from "../xmas/art.js";
import { petLevel, petStage } from "../xmas/core.js";
import { species } from "../xmas/data.js";
import { awardCompanionXp, expeditionPercent } from "./petrow-state.js";

const BIOMES = [
  { id: "furry",   icon: "🦊", name: "Furry Den Egg",        col: "#f49858", desc: "Foxes, bunnies, raccoons, otters & red pandas" },
  { id: "aquatic", icon: "🐙", name: "Tidepool Reef Egg",    col: "#58b8f4", desc: "Octopuses, axolotls, seals, sharks & sea bunnies" },
  { id: "avian",   icon: "🦋", name: "Sky Canopy Egg",       col: "#98e078", desc: "Butterflies, owls, swans, toucans & puffins" },
  { id: "reptile", icon: "🐌", name: "Mossy Terrarium Egg",  col: "#b8e068", desc: "Snails, frogs, chameleons, beetles & turtles" },
  { id: "mythic",  icon: "🐉", name: "Starlight Mythic Egg", col: "#c888ff", desc: "Dragons, unicorns, spirits & starlight legends" },
];

const EXPEDITIONS = [
  { id: "butterflies", icon: "🦋", name: "Butterfly Conservatory", dur: 15, mon: 35, bells: 12, xp: 25, blurb: "Gather sweet nectar dust and pressed wildflower petals." },
  { id: "raccoons",    icon: "🦝", name: "Midnight Tea-Alley",     dur: 20, mon: 48, bells: 16, xp: 35, blurb: "Trade shiny bottlecaps for warm taiyaki and roasted chestnuts." },
  { id: "waterfowl",   icon: "🦢", name: "Misty Swan Boathouse",   dur: 25, mon: 60, bells: 20, xp: 45, blurb: "Skim silver pond ripples for floating lotus tokens." },
  { id: "snails",      icon: "🐌", name: "Mossy Snail Terrarium",  dur: 30, mon: 75, bells: 25, xp: 60, blurb: "Forage glowing cave mushrooms and morning dewdrop pearls." },
];

export function createPlazaKiosks({ ensurePR, openModal, plots, catalogIds, s, commit, toast, ping }) {
  // 1. Habitat Egg Incubator
  let warmBiome = null;
  let warmTaps = 0;

  function openIncubator() {
    const d = ensurePR();
    if (!d) return toast?.("Loading Pet Row data...");
    const { x } = d;

    if (warmBiome) {
      const b = BIOMES.find((it) => it.id === warmBiome);
      const pct = Math.min(100, warmTaps * 25);
      openModal("🥚 Habitat Egg Incubator", `Warming your ${b.name}`, `
        <div style="text-align:center;padding:8px 0">
          <div style="font-size:56px;line-height:1.1;margin-bottom:8px;transition:transform .12s;transform:scale(${1 + warmTaps * 0.06})">🥚</div>
          <p style="margin:0 0 10px;color:#ffe8b8">Warmth: <strong>${pct}%</strong> (${warmTaps}/4 taps)</p>
          <div style="max-width:260px;height:10px;margin:0 auto 14px;border-radius:99px;background:rgba(255,255,255,.15);overflow:hidden">
            <div style="width:${pct}%;height:100%;background:${b.col};transition:width .18s"></div>
          </div>
          <button type="button" class="btn btn-accent" id="inc-tap">${warmTaps >= 3 ? "✨ Hatch Now!" : "🤲 Warm Egg"}</button>
        </div>`, (el) => {
        el.querySelector("#inc-tap").onclick = () => {
          warmTaps++;
          ping?.("choice");
          if (warmTaps < 4) return openIncubator();
          const pool = plots.filter((p) => p.cat === warmBiome).flatMap((p) => p.ids);
          const missing = pool.filter((id) => !x.pets?.[id]);
          const pickFrom = missing.length && Math.random() < 0.72 ? missing : pool;
          const hatchedId = pickFrom[Math.floor(Math.random() * pickFrom.length)] || catalogIds[0];
          const sp = species(hatchedId);
          const isNew = !x.pets?.[hatchedId];
          x.pets ||= {};
          if (isNew) {
            x.pets[hatchedId] = { id: hatchedId, xp: 15, joy: 100, born: Date.now() };
          } else {
            x.pets[hatchedId].xp = (x.pets[hatchedId].xp || 0) + 35;
            x.pets[hatchedId].joy = 100;
            s.mon += 20;
          }
          warmBiome = null;
          warmTaps = 0;
          commit();
          toast?.(isNew ? `Hatched NEW ${sp?.[1] || hatchedId}!` : `${sp?.[1] || hatchedId} gained +35 XP & +20 mon!`);
          openModal("🎉 Egg Hatched!", sp?.[1] || hatchedId, `
            <div style="text-align:center">
              <div style="display:inline-block;margin:6px 0">${petSvg(hatchedId, 1, "happy", { size: 96 })}</div>
              <p><strong>${esc(sp?.[1] || hatchedId)}</strong> ${isNew ? '<span class="pill" style="background:#3a7a4a;color:#fff">NEW!</span>' : '<span class="pill">+35 XP & +20 mon</span>'}</p>
              <p class="muted" style="max-width:360px;margin:6px auto 14px">${esc(sp?.[8] || "A cheerful Pet Row companion!")}</p>
              <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
                <button type="button" class="btn btn-accent" id="inc-active">Set as Active Companion</button>
                <button type="button" class="btn" id="inc-more">Incubate Another</button>
              </div>
            </div>`, (resEl) => {
            resEl.querySelector("#inc-active").onclick = () => { x.active = hatchedId; commit(); toast?.(`${sp?.[1] || hatchedId} is now following you!`); openIncubator(); };
            resEl.querySelector("#inc-more").onclick = () => openIncubator();
          });
        };
      });
      return;
    }

    openModal("🥚 Habitat Egg Incubator", "Pick a biome egg to warm & hatch right here on Pet Row", `
      <p class="muted" style="margin:0 0 10px">Choose an egg for <strong>45 mon</strong> or <strong>15 Snowbells</strong>. Unowned species have a boosted hatch rate!</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px">
        ${BIOMES.map((b) => {
          const pool = plots.filter((p) => p.cat === b.id).flatMap((p) => p.ids);
          const have = pool.filter((id) => !!x.pets?.[id]).length;
          return `<div style="padding:10px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid ${b.col}55;display:flex;flex-direction:column;gap:6px">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong>${b.icon} ${b.name}</strong>
              <span class="pill">${have}/${pool.length}</span>
            </div>
            <small class="muted">${b.desc}</small>
            <div style="display:flex;gap:6px;margin-top:auto;padding-top:4px">
              <button type="button" class="btn btn-sm btn-accent" data-buy-mon="${b.id}" ${s.mon < 45 ? "disabled" : ""}>45 mon</button>
              <button type="button" class="btn btn-sm" data-buy-bell="${b.id}" ${(x.bells || 0) < 15 ? "disabled" : ""}>15 🔔</button>
            </div>
          </div>`;
        }).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-buy-mon]").forEach((btn) => (btn.onclick = () => {
        if (s.mon < 45) return toast?.("Need 45 mon!");
        s.mon -= 45; warmBiome = btn.dataset.buyMon; warmTaps = 0; commit(); openIncubator();
      }));
      el.querySelectorAll("[data-buy-bell]").forEach((btn) => (btn.onclick = () => {
        if ((x.bells || 0) < 15) return toast?.("Need 15 Snowbells!");
        x.bells -= 15; warmBiome = btn.dataset.buyBell; warmTaps = 0; commit(); openIncubator();
      }));
    });
  }

  // 2. Pet Row Expedition Board
  let expTimer = 0;
  function openExpeditions() {
    clearInterval(expTimer);
    const d = ensurePR();
    if (!d) return toast?.("Loading Pet Row data...");
    const { x, pr } = d;
    const exp = pr.expedition;

    if (exp) {
      const dest = EXPEDITIONS.find((e) => e.id === exp.destId) || EXPEDITIONS[0];
      const sp = species(exp.petId);
      const pet = x.pets?.[exp.petId];
      const renderProgress = (el) => {
        const elapsed = Date.now() - exp.startAt;
        const rem = Math.max(0, dest.dur * 1000 - elapsed);
        const pct = expeditionPercent(dest.dur, rem);
        const bar = el.querySelector("[data-exp-bar]");
        const txt = el.querySelector("[data-exp-txt]");
        const btn = el.querySelector("#exp-claim");
        if (bar) bar.style.width = `${pct}%`;
        if (txt) txt.textContent = rem > 0 ? `${Math.ceil(rem / 1000)}s remaining (${pct}%)` : "Expedition complete! Ready to claim!";
        if (btn) btn.disabled = rem > 0;
        if (rem <= 0) clearInterval(expTimer);
      };

      openModal("🧭 Pet Row Expedition Board", `${dest.icon} ${dest.name}`, `
        <div style="text-align:center;padding:8px 0">
          <div style="display:inline-block;margin-bottom:6px">${petSvg(exp.petId, petStage(petLevel(pet || { xp: 0 }).level), "happy", { size: 78, variant: pet?.variant })}</div>
          <p style="margin:0 0 8px"><strong>${esc(pet?.name || sp?.[1] || exp.petId)}</strong> is exploring <strong>${dest.name}</strong>!</p>
          <p data-exp-txt style="margin:0 0 10px;color:#ffe8b8"></p>
          <div style="max-width:300px;height:12px;margin:0 auto 14px;border-radius:99px;background:rgba(255,255,255,.15);overflow:hidden">
            <div data-exp-bar style="width:0%;height:100%;background:#7fe0ff;transition:width .25s"></div>
          </div>
          <button type="button" class="btn btn-accent" id="exp-claim" disabled>Claim Loot (+${dest.mon} mon, +${dest.bells} 🔔, +${dest.xp} XP)</button>
        </div>`, (el) => {
        renderProgress(el);
        expTimer = setInterval(() => {
          if (!el.isConnected) return clearInterval(expTimer);
          renderProgress(el);
        }, 500);
        el.querySelector("#exp-claim").onclick = () => {
          if (Date.now() - exp.startAt < dest.dur * 1000) return;
          s.mon += dest.mon;
          x.bells = (x.bells || 0) + dest.bells;
          awardCompanionXp(x, exp.petId, dest.xp);
          pr.expedition = null;
          commit();
          toast?.(`Expedition complete! +${dest.mon} mon, +${dest.bells} Snowbells & +${dest.xp} XP!`);
          openExpeditions();
        };
      });
      return;
    }

    const petId = x.active && x.pets?.[x.active] ? x.active : Object.keys(x.pets || {})[0];
    const sp = petId ? species(petId) : null;
    openModal("🧭 Pet Row Expedition Board", "Send a companion on a quick sightseeing errand", `
      ${petId ? `<p class="muted" style="margin:0 0 10px">Explorer: <strong>${esc(x.pets[petId]?.name || sp?.[1] || petId)}</strong></p>` : `<p style="color:#ffb8c8">Hatch or adopt at least one pet to send on expeditions!</p>`}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">
        ${EXPEDITIONS.map((e) => `<div style="padding:10px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);display:flex;flex-direction:column;gap:6px">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <strong>${e.icon} ${e.name}</strong>
            <span class="pill">${e.dur}s</span>
          </div>
          <small class="muted">${e.blurb}</small>
          <small style="color:#ffd27a">Reward: +${e.mon} mon · +${e.bells} 🔔 · +${e.xp} XP</small>
          <button type="button" class="btn btn-sm btn-accent" data-exp-go="${e.id}" ${petId ? "" : "disabled"} style="margin-top:auto">Send Explorer</button>
        </div>`).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-exp-go]").forEach((btn) => (btn.onclick = () => {
        if (!petId) return;
        pr.expedition = { destId: btn.dataset.expGo, petId, startAt: Date.now() };
        commit();
        openExpeditions();
      }));
    });
  }

  // 3. Pet Row Daily Trivia
  function openTrivia() {
    const d = ensurePR();
    if (!d) return toast?.("Loading Pet Row data...");
    const { x, pr } = d;
    const day = today();
    if (pr.triviaDay !== day) { pr.triviaDay = day; pr.triviaCount = 0; pr.triviaRight = 0; }

    if (pr.triviaCount >= 3) {
      openModal("🃏 Pet Row Daily Trivia", "Come back tomorrow for 3 fresh questions!", `
        <div style="text-align:center;padding:12px 0">
          <div style="font-size:44px;margin-bottom:8px">🏆</div>
          <p>Today's Score: <strong>${pr.triviaRight}/3</strong> correct!</p>
          <p class="muted">You've completed today's Pet Row Trivia challenge.</p>
        </div>`);
      return;
    }

    const pool = plots.flatMap((h) => h.rows.map((r) => ({ ...r, houseName: h.name, houseIcon: h.icon })));
    const target = pool[Math.floor(Math.random() * pool.length)];
    const distractors = [];
    while (distractors.length < 3 && pool.length >= 4) {
      const cand = pool[Math.floor(Math.random() * pool.length)];
      if (cand.id !== target.id && !distractors.some((d) => d.id === cand.id)) distractors.push(cand);
    }
    const choices = [target, ...distractors].sort(() => Math.random() - 0.5);
    const kind = pr.triviaCount % 3;
    const promptText = kind === 0
      ? `Which Pet Row species has the scientific name "${target.sci}"?`
      : kind === 1
      ? `Which species lives in ${target.houseIcon} ${target.houseName} and is described as: "${target.personality}"`
      : `Who matches this field note: "${target.habit}"?`;

    openModal("🃏 Pet Row Daily Trivia", `Question ${pr.triviaCount + 1} of 3 · +25 mon & +10 🔔 per right answer`, `
      <div style="max-width:440px;margin:0 auto">
        <p style="font-size:15px;line-height:1.45;margin:0 0 12px;color:#ffe8b8">${esc(promptText)}</p>
        <div style="display:grid;gap:8px">
          ${choices.map((c) => `<button type="button" class="btn" data-ans="${esc(c.id)}" style="justify-content:flex-start;text-align:left;padding:10px 12px">${esc(c.name)} <span class="muted" style="margin-left:auto;font-size:11px">${c.houseIcon}</span></button>`).join("")}
        </div>
      </div>`, (el) => {
      el.querySelectorAll("[data-ans]").forEach((btn) => (btn.onclick = () => {
        const right = btn.dataset.ans === target.id;
        pr.triviaCount++;
        if (right) {
          pr.triviaRight++;
          s.mon += 25;
          x.bells = (x.bells || 0) + 10;
          if (x.active && x.pets?.[x.active]) awardCompanionXp(x, x.active, 15);
          toast?.(`Correct! It's ${target.name}! +25 mon, +10 Snowbells & +15 XP!`);
        } else {
          toast?.(`Oops! The answer was ${target.name} (${target.houseName}).`);
        }
        commit();
        openTrivia();
      }));
    });
  }

  // 4. Pet Coat & Mood Studio
  let studioMood = "happy";
  let studioStage = 0; // 0 = auto
  function openStudio() {
    const d = ensurePR();
    if (!d) return toast?.("Loading Pet Row data...");
    const { x, pr } = d;
    const id = x.active && x.pets?.[x.active] ? x.active : Object.keys(x.pets || {})[0];
    if (!id) {
      return openModal("🎨 Pet Coat & Mood Studio", "No companions yet", `<p>Hatch or adopt a pet first to customize their nickname and pose in the Studio!</p>`);
    }
    const pet = x.pets[id];
    const sp = species(id);
    const autoStage = petStage(petLevel(pet).level);
    const showStage = studioStage || autoStage;
    const styledToday = pr.studioDay === today();

    openModal("🎨 Pet Coat & Mood Studio", `Posing & renaming ${pet.name || sp?.[1] || id}`, `
      <div style="text-align:center">
        <div style="display:inline-block;padding:12px 24px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,210,122,.3);margin-bottom:10px">
          ${petSvg(id, showStage, studioMood, { size: 112, variant: pet.variant })}
        </div>
        <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:10px">
          ${["happy", "sleepy", "sad"].map((m) => `<button type="button" class="chip${studioMood === m ? " on" : ""}" data-mood="${m}">${m === "happy" ? "😊 Happy" : m === "sleepy" ? "😴 Sleepy" : "🥺 Pout"}</button>`).join("")}
          ${[[0, "Auto"], [1, "Baby"], [2, "Teen"], [3, "Adult"]].map(([st, lbl]) => `<button type="button" class="chip${studioStage === st ? " on" : ""}" data-stg="${st}">${lbl}</button>`).join("")}
        </div>
        <div style="display:flex;gap:6px;justify-content:center;align-items:center;margin-bottom:12px;flex-wrap:wrap">
          <input type="text" id="st-name" value="${esc(pet.name || "")}" maxlength="24" placeholder="${esc(sp?.[1] || "Nickname…")}" style="padding:6px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.1);color:#fff;width:180px">
          <button type="button" class="btn btn-sm" id="st-save">Save Name</button>
        </div>
        <button type="button" class="btn btn-accent" id="st-spark" ${styledToday ? "disabled" : ""}>${styledToday ? "Style Spark Claimed Today ✓" : "✨ Claim Daily Style Spark (+30 mon, +15 🔔, +20 XP)"}</button>
      </div>`, (el) => {
      el.querySelectorAll("[data-mood]").forEach((b) => (b.onclick = () => { studioMood = b.dataset.mood; openStudio(); }));
      el.querySelectorAll("[data-stg]").forEach((b) => (b.onclick = () => { studioStage = Number(b.dataset.stg); openStudio(); }));
      el.querySelector("#st-save").onclick = () => {
        const val = el.querySelector("#st-name").value.trim().slice(0, 24);
        if (val) pet.name = val;
        else delete pet.name;
        commit();
        toast?.(val ? `Renamed to ${val}!` : "Reset to species name!");
        openStudio();
      };
      el.querySelector("#st-spark").onclick = () => {
        if (pr.studioDay === today()) return;
        pr.studioDay = today();
        s.mon += 30;
        x.bells = (x.bells || 0) + 15;
        awardCompanionXp(x, id, 20);
        commit();
        toast?.("✨ Style Spark! +30 mon, +15 Snowbells & +20 Pet XP!");
        openStudio();
      };
    });
  }

  // 5. Daily Streak Chest
  function openStreak() {
    const d = ensurePR();
    if (!d) return toast?.("Loading Pet Row data...");
    const { x, pr } = d;
    const day = today();
    const claimed = pr.streakClaimDay === day;
    const streak = pr.streakDays || 0;
    const nextStreak = claimed ? streak : streak + 1;
    const monBonus = 25 + Math.min(7, nextStreak) * 10;
    const bellBonus = 10 + Math.min(7, nextStreak) * 5;

    openModal("🔥 Pet Row Daily Streak Chest", "Visit Pet Row daily for escalating rewards", `
      <div style="text-align:center;padding:8px 0">
        <div style="font-size:48px;margin-bottom:6px">${claimed ? "✨" : "🎁"}</div>
        <p style="font-size:16px;margin:0 0 6px">Current Streak: <strong>${streak} day${streak === 1 ? "" : "s"}</strong></p>
        <p class="muted" style="margin:0 0 14px">${claimed ? "You've already opened today's Streak Chest! Come back tomorrow." : `Open today's chest for +${monBonus} mon & +${bellBonus} Snowbells!`}</p>
        <button type="button" class="btn btn-accent" id="str-claim" ${claimed ? "disabled" : ""}>${claimed ? "Claimed Today ✓" : `Open Day ${nextStreak} Chest`}</button>
      </div>`, (el) => {
      el.querySelector("#str-claim").onclick = () => {
        if (pr.streakClaimDay === today()) return;
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        pr.streakDays = pr.streakClaimDay === yesterday ? (pr.streakDays || 0) + 1 : 1;
        pr.streakClaimDay = today();
        const rewardMon = 25 + Math.min(7, pr.streakDays) * 10;
        const rewardBells = 10 + Math.min(7, pr.streakDays) * 5;
        s.mon += rewardMon;
        x.bells = (x.bells || 0) + rewardBells;
        commit();
        toast?.(`🔥 Day ${pr.streakDays} Streak! +${rewardMon} mon & +${rewardBells} Snowbells!`);
        openStreak();
      };
    });
  }

  // 6. Pet Row Milestones
  const MILESTONES = [
    { id: "col10",   need: 10,   title: "Neighborhood Friend",   desc: "Collect 10 Pet Row species",   mon: 40,  bells: 15 },
    { id: "col50",   need: 50,   title: "Promenade Regular",     desc: "Collect 50 Pet Row species",   mon: 90,  bells: 35 },
    { id: "col150",  need: 150,  title: "Sanctuary Curator",     desc: "Collect 150 Pet Row species",  mon: 180, bells: 70 },
    { id: "col400",  need: 400,  title: "Grand Menagerie Keeper",desc: "Collect 400 Pet Row species",  mon: 350, bells: 120 },
    { id: "col1000", need: 1000, title: "Legend of Pet Row",     desc: "Collect 1,000 Pet Row species",mon: 800, bells: 250 },
  ];

  function openMilestones() {
    const d = ensurePR();
    if (!d) return toast?.("Loading Pet Row data...");
    const { x, pr } = d;
    const have = catalogIds.filter((id) => !!x.pets?.[id]).length;
    pr.plazaMilestones ||= {};

    openModal("🏆 Pet Row Collection Milestones", `${have.toLocaleString("en-US")} / ${catalogIds.length.toLocaleString("en-US")} species collected`, `
      <div style="display:grid;gap:8px">
        ${MILESTONES.map((m) => {
          const got = !!pr.plazaMilestones[m.id];
          const can = have >= m.need && !got;
          return `<div style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid ${got ? "#68d88855" : can ? "#ffd27a" : "rgba(255,255,255,.14)"}">
            <div style="flex:1">
              <strong>${m.title}</strong> <span class="pill">${Math.min(have, m.need)}/${m.need}</span>
              <div class="muted" style="font-size:12px">${m.desc} · +${m.mon} mon & +${m.bells} 🔔</div>
            </div>
            <button type="button" class="btn btn-sm ${can ? "btn-accent" : ""}" data-ms="${m.id}" ${can ? "" : "disabled"}>${got ? "Claimed ✓" : can ? "Claim!" : "Locked"}</button>
          </div>`;
        }).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-ms]").forEach((btn) => (btn.onclick = () => {
        const m = MILESTONES.find((it) => it.id === btn.dataset.ms);
        if (!m || pr.plazaMilestones[m.id] || have < m.need) return;
        pr.plazaMilestones[m.id] = 1;
        s.mon += m.mon;
        x.bells = (x.bells || 0) + m.bells;
        commit();
        toast?.(`🏆 ${m.title}! +${m.mon} mon & +${m.bells} Snowbells!`);
        openMilestones();
      }));
    });
  }

  // 7. Pet Row Jukebox & Chime Moods
  const TRACKS = [
    { id: "dawn",     icon: "🌅", name: "Dawn Birdsong Chime",   notes: [523.25, 659.25, 783.99, 1046.5] },
    { id: "lantern",  icon: "🏮", name: "Lantern Night Market",  notes: [440, 523.25, 659.25, 880] },
    { id: "tidepool", icon: "🌊", name: "Tidepool Shell Breeze", notes: [392, 493.88, 587.33, 783.99] },
    { id: "moss",     icon: "🌿", name: "Mossy Raindrop Waltz",  notes: [349.23, 440, 523.25, 698.46] },
  ];

  function playChime(notes) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.45);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.14);
        osc.stop(ctx.currentTime + i * 0.14 + 0.5);
      });
    } catch {}
  }

  function openJukebox() {
    const d = ensurePR();
    if (!d) return toast?.("Loading Pet Row data...");
    const { x, pr } = d;
    const jukeDone = pr.jukeboxDay === today();

    openModal("🎶 Pet Row Promenade Jukebox", "Play cozy chime melodies for your companions", `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:12px">
        ${TRACKS.map((t) => `<button type="button" class="btn" data-track="${t.id}" style="justify-content:flex-start;padding:10px 12px">${t.icon} ${t.name}</button>`).join("")}
      </div>
      <div style="text-align:center">
        <button type="button" class="btn btn-accent" id="jk-note" ${jukeDone ? "disabled" : ""}>${jukeDone ? "Harmony Note Claimed Today ✓" : "🎵 Claim Daily Harmony Note (+20 mon, +10 🔔, +15 XP)"}</button>
      </div>`, (el) => {
      el.querySelectorAll("[data-track]").forEach((btn) => (btn.onclick = () => {
        const t = TRACKS.find((it) => it.id === btn.dataset.track);
        if (!t) return;
        playChime(t.notes);
        toast?.(`🎶 Now playing: ${t.name}`);
      }));
      el.querySelector("#jk-note").onclick = () => {
        if (pr.jukeboxDay === today()) return;
        pr.jukeboxDay = today();
        s.mon += 20;
        x.bells = (x.bells || 0) + 10;
        if (x.active && x.pets?.[x.active]) awardCompanionXp(x, x.active, 15);
        commit();
        toast?.("🎵 Harmony Note! +20 mon, +10 Snowbells & +15 Pet XP!");
        openJukebox();
      };
    });
  }

  // 8. Pet Row Group Picnic Basket
  const PICNIC_BASKETS = [
    { id: "mochi",  icon: "🍡", name: "Matcha Mochi Basket" },
    { id: "berry",  icon: "🍓", name: "Wildberry Tart Basket" },
    { id: "bento",  icon: "🍱", name: "Starlight Bento Basket" },
  ];

  function openPicnic() {
    const d = ensurePR();
    if (!d) return toast?.("Loading Pet Row data...");
    const { x, pr } = d;
    const owned = Object.keys(x.pets || {});
    const guests = owned.slice(0, 3);
    const picDone = pr.picnicDay === today();

    openModal("🧺 Pet Row Picnic Basket", "Share a cozy meadow picnic with up to 3 companions", `
      ${guests.length ? `
        <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap;margin:8px 0 12px">
          ${guests.map((id) => {
            const p = x.pets[id], sp = species(id);
            return `<div style="text-align:center">${petSvg(id, petStage(petLevel(p).level), "happy", { size: 68, variant: p.variant })}<br><small><strong>${esc(p.name || sp?.[1] || id)}</strong></small></div>`;
          }).join("")}
        </div>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
          ${PICNIC_BASKETS.map((b) => `<button type="button" class="btn btn-accent" data-pic="${b.id}" ${picDone ? "disabled" : ""}>${b.icon} ${b.name}</button>`).join("")}
        </div>
        ${picDone ? `<p class="muted" style="text-align:center;margin-top:10px">Picnic enjoyed today! Come back tomorrow for another basket.</p>` : ""}
      ` : `<p style="text-align:center">Hatch or adopt at least one pet to host a picnic!</p>`}`, (el) => {
      el.querySelectorAll("[data-pic]").forEach((btn) => (btn.onclick = () => {
        if (pr.picnicDay === today() || !guests.length) return;
        const b = PICNIC_BASKETS.find((it) => it.id === btn.dataset.pic);
        pr.picnicDay = today();
        for (const id of guests) awardCompanionXp(x, id, 20);
        s.mon += 25;
        commit();
        toast?.(`🧺 Shared ${b?.name || "a picnic"} with ${guests.length} pet${guests.length === 1 ? "" : "s"}! +20 XP each & +25 mon!`);
        openPicnic();
      }));
    });
  }

  // 9. Pet Row Fortune & Omikuji Slip
  const FORTUNES = [
    ["Great Blessing (Daikichi)", "Your next walk down Pet Row brings a shimmering surprise!"],
    ["Sunny Blessing (Chukichi)", "A cheerful companion is extra eager to learn a new trick today."],
    ["Gentle Blessing (Shokichi)", "Cozy tea and warm lanterns make every step twice as lucky."],
    ["Starlight Blessing (Kichi)", "Look closely near the conservatory—something rare is peeking out!"],
  ];

  function openFortune() {
    const d = ensurePR();
    if (!d) return toast?.("Loading Pet Row data...");
    const { x, pr } = d;
    const day = today();
    const drawn = pr.fortuneDay === day;
    const luckyId = pr.fortunePet || catalogIds[Math.floor(Math.random() * catalogIds.length)];
    const sp = species(luckyId);
    const slip = FORTUNES[(pr.fortuneIdx ?? 0) % FORTUNES.length];

    openModal("🔮 Pet Row Fortune & Omikuji", "Draw your daily Pet Row fortune slip", `
      <div style="text-align:center;padding:8px 0">
        ${drawn ? `
          <div style="display:inline-block;margin-bottom:6px">${petSvg(luckyId, 1, "happy", { size: 80 })}</div>
          <p style="font-size:16px;margin:4px 0"><strong>${slip[0]}</strong></p>
          <p class="muted" style="max-width:360px;margin:0 auto 10px">${slip[1]}</p>
          <p style="color:#ffd27a">Today's Lucky Spirit: <strong>${esc(sp?.[1] || luckyId)}</strong></p>
        ` : `
          <div style="font-size:48px;margin-bottom:8px">🎋</div>
          <p class="muted" style="max-width:360px;margin:0 auto 14px">Shake the wooden omikuji box for today's fortune, lucky companion spirit, +30 mon, +12 Snowbells, and +20 XP!</p>
        `}
        <button type="button" class="btn btn-accent" id="ft-draw" ${drawn ? "disabled" : ""}>${drawn ? "Fortune Drawn Today ✓" : "✨ Draw Today's Fortune"}</button>
      </div>`, (el) => {
      el.querySelector("#ft-draw").onclick = () => {
        if (pr.fortuneDay === today()) return;
        pr.fortuneDay = today();
        pr.fortuneIdx = Math.floor(Math.random() * FORTUNES.length);
        pr.fortunePet = catalogIds[Math.floor(Math.random() * catalogIds.length)];
        s.mon += 30;
        x.bells = (x.bells || 0) + 12;
        if (x.active && x.pets?.[x.active]) awardCompanionXp(x, x.active, 20);
        commit();
        toast?.(`🔮 ${FORTUNES[pr.fortuneIdx][0]}! +30 mon, +12 Snowbells & +20 XP!`);
        openFortune();
      };
    });
  }

  // 10. Pet Row Postcard Exchange
  const PENPALS = [
    { id: "butterflies", icon: "🦋", name: "Conservatory Keeper",  reply: "Sent back pressed milkweed petals & a jar of nectar!" },
    { id: "raccoons",    icon: "🦝", name: "Tea-Alley Tanuki",     reply: "Sent back a warm chestnut taiyaki & a lucky leaf!" },
    { id: "waterfowl",   icon: "🦢", name: "Boathouse Swan",       reply: "Sent back a silver lotus token from the misty pier!" },
    { id: "dinos",       icon: "🦕", name: "Fern Valley Keeper",   reply: "Sent back a polished golden fern-amber pebble!" },
  ];

  function openPostcards() {
    const d = ensurePR();
    if (!d) return toast?.("Loading Pet Row data...");
    const { x, pr } = d;
    const sent = pr.postcardDay === today();
    const petId = x.active && x.pets?.[x.active] ? x.active : Object.keys(x.pets || {})[0];
    const sp = petId ? species(petId) : null;

    openModal("📬 Pet Row Postcard Exchange", "Mail a companion postcard to a sanctuary keeper", `
      ${petId ? `<p class="muted" style="margin:0 0 10px">Postcard star: <strong>${esc(x.pets[petId]?.name || sp?.[1] || petId)}</strong> · Daily reply gift: +35 mon & +15 🔔</p>` : `<p style="color:#ffb8c8">Adopt a pet first to star on your postcard!</p>`}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px">
        ${PENPALS.map((p) => `<div style="padding:10px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);display:flex;flex-direction:column;gap:6px">
          <strong>${p.icon} ${p.name}</strong>
          <small class="muted">${p.reply}</small>
          <button type="button" class="btn btn-sm btn-accent" data-pc="${p.id}" ${sent || !petId ? "disabled" : ""} style="margin-top:auto">${sent ? "Mailed Today ✓" : "Send Postcard"}</button>
        </div>`).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-pc]").forEach((btn) => (btn.onclick = () => {
        if (pr.postcardDay === today() || !petId) return;
        const p = PENPALS.find((it) => it.id === btn.dataset.pc);
        pr.postcardDay = today();
        s.mon += 35;
        x.bells = (x.bells || 0) + 15;
        commit();
        toast?.(`📬 Mailed to ${p?.name}! +35 mon & +15 Snowbells!`);
        openPostcards();
      }));
    });
  }

  // 11. Pet Row Almanac & Stats
  function openAlmanac() {
    const d = ensurePR();
    if (!d) return toast?.("Loading Pet Row data...");
    const { x } = d;
    const have = catalogIds.filter((id) => !!x.pets?.[id]).length;
    const pct = catalogIds.length ? Math.round((have / catalogIds.length) * 100) : 0;

    openModal("🕰️ Pet Row Grand Almanac", `${plots.length} Sanctuaries · ${catalogIds.length.toLocaleString("en-US")} Species`, `
      <div style="display:grid;gap:10px">
        <div style="padding:10px;border-radius:10px;background:rgba(255,255,255,.06);display:flex;justify-content:space-between;align-items:center">
          <strong>Overall Collection</strong>
          <span class="pill">${have.toLocaleString("en-US")} / ${catalogIds.length.toLocaleString("en-US")} (${pct}%)</span>
        </div>
        ${BIOMES.map((b) => {
          const bPlots = plots.filter((p) => p.cat === b.id);
          const bIds = bPlots.flatMap((p) => p.ids);
          const bHave = bIds.filter((id) => !!x.pets?.[id]).length;
          const bPct = bIds.length ? Math.round((bHave / bIds.length) * 100) : 0;
          return `<div style="padding:9px 10px;border-radius:10px;background:rgba(255,255,255,.05)">
            <div style="display:flex;justify-content:space-between;margin-bottom:5px">
              <span>${b.icon} <strong>${b.name.replace(" Egg", "")}</strong> (${bPlots.length} houses)</span>
              <span>${bHave}/${bIds.length} (${bPct}%)</span>
            </div>
            <div style="height:8px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden">
              <div style="width:${bPct}%;height:100%;background:${b.col}"></div>
            </div>
          </div>`;
        }).join("")}
      </div>`);
  }

  // 12. Pet Row Mini-Carnival (Golden Acorn Shell Game)
  let shellResult = "";
  function openCarnival() {
    const d = ensurePR();
    if (!d) return toast?.("Loading Pet Row data...");
    const { x } = d;

    openModal("🎪 Pet Row Golden Acorn Shell Game", "Wager 20 mon — find the Golden Acorn for 45 mon + 15 XP!", `
      <div style="text-align:center;padding:8px 0">
        <p class="muted" style="margin:0 0 12px">Pick one of the three walnut shells below! Even if you miss, you win 10 mon consolation.</p>
        <div style="display:flex;gap:14px;justify-content:center;margin-bottom:12px">
          ${[0, 1, 2].map((i) => `<button type="button" class="btn btn-accent" data-sh="${i}" ${s.mon < 20 ? "disabled" : ""} style="font-size:24px;padding:14px 20px">🌰</button>`).join("")}
        </div>
        ${shellResult ? `<p style="color:#ffd27a;font-weight:600">${esc(shellResult)}</p>` : ""}
      </div>`, (el) => {
      el.querySelectorAll("[data-sh]").forEach((btn) => (btn.onclick = () => {
        if (s.mon < 20) return toast?.("Need 20 mon to play!");
        const pick = Number(btn.dataset.sh);
        const win = Math.floor(Math.random() * 3);
        s.mon -= 20;
        if (pick === win) {
          s.mon += 45;
          if (x.active && x.pets?.[x.active]) awardCompanionXp(x, x.active, 15);
          shellResult = `🎉 Found the Golden Acorn under shell #${win + 1}! +45 mon & +15 XP!`;
        } else {
          s.mon += 10;
          shellResult = `Close! It was under shell #${win + 1}. +10 mon consolation!`;
        }
        commit();
        openCarnival();
      }));
    });
  }

  return { openIncubator, openExpeditions, openTrivia, openStudio, openStreak, openMilestones, openJukebox, openPicnic, openFortune, openPostcards, openAlmanac, openCarnival };
}
