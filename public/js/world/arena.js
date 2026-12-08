// The Astral Arena: Boss Rush & 4-Champion Gauntlet using the boss engine.
import { BOSSES, startBoss } from "./boss.js";
import { drawFox } from "./art.js";
import { esc } from "../util.js";

export const ARENA_CHAMPS = ["paper_ronin", "tide_chimera", "meridian_mech", "nine_shadow", "glasswing", "kiln_wyrm", "tick_colossus", "thimble_sovereign", "velvet_comet_boss", "moss_clockman", "midnight_baker_boss", "dragon_post_boss", "arcade_cabinet_boss", "websim_sovereign", "stage_manager_zero", "pulse_map_boss", "cal_cruise_admiral", "saltwind_tide_boss", "moonlit_broker_boss", "rain_curator_boss", "brassbird_conductor_boss", "foxglove_ferryman_boss", "hollow_chime_boss", "papermoon_kraken_boss", "nightgarden_broadcaster_boss", "saltlantern_phantom_boss", "tealine_conductor_boss", "moonrepair_crater_boss", "sashavelvette_warden_boss", "weather_gale_boss", "bluehour_eclipse_boss", "smalldoors_root_boss", "postcats_shadow_boss", "cal_drowned_cantor", "cal_lighthouse_maw", "cal_first_silence", "conv_faceless_cartographer", "kd_flood_bell", "sb_pearl_crab", "lm_escaped_sea", "ss_tomorrow_stamp", "sw_moon_concierge", "co_orchard_alarm", "rt_lying_portrait", "mt_empty_vitrine", "sg_seven_echoes", "pc_unfolded_lion", "vl_warm_ash_tome", "sw_fountain_guest", "co_memory_winter", "rt_honey_queen", "ie_typewriter_bird", "ie_choir_automaton", "ot_unanswered_kettle", "ot_mothglass_keeper", "bb_unscheduled_guard", "bb_clinic_echo", "ut_fifth_mic_phantom", "ut_crumb_moon_baker", "sa_queen_index", "sa_drowned_index", "at_acorn_crow"];
export const BW_CHAMPS = ["gargoyleking", "quorumgoose", "firstwinter", "griefwarden", "thermalcore", "paperwork", "sugarrush", "threeseconds", "hrs_bailiff", "compliance_agent", "choir_conductor", "growing_ward", "leaseholder_0b", "original_bargain", "rewrite_director", "giftshop_cashier", "wbrk_dead_air", "market_alderman", "hoa_covenant_warden", "moving_building_boss", "unclaimed_clerk_boss", "bw_self_filing_index", "bw_safety_manual_boss", "bw_resigned_mascot", "bw_snow_bell_warden", "bw_lost_found_curator", "bw_vow_collector", "bw_estate_broker", "dbw_printer_hydra", "dbw_zero_g_gargoyle", "dbw_six_century_dean", "conv_tide_of_hush", "conv_the_hush", "conv_afterlight_warden", "kitsu_nine_lantern_fox"];
export const INC_CHAMPS = ["second_hinge_boss", "errata_architect_boss", "cal_terms_boss", "cal_last_voice_boss", "aurora_portal_boss", "pale_knight_boss", "ni_bell_beneath", "ni_seam_echo_boss"];
export const BR_CHAMPS = ["br_night_shift_boss", "br_hotel_concierge_boss", "br_memory_keeper_boss", "br_corbenic_warden_boss", "br_thalasso_leviathan_boss", "br_spiral_custodian_boss"];
export const WF_CHAMPS = ["twelvebell_leviathan_boss", "sugarplum_express_boss", "polar_sovereign_boss", "midwinter_sovereign_boss", "sg_eel_maestro", "vl_whale_canticle", "ss2_still_lighthouse", "rs_ice_beacon_warden"];
export const ALL_CHAMPS = [...ARENA_CHAMPS, ...BW_CHAMPS, ...INC_CHAMPS, ...BR_CHAMPS, ...WF_CHAMPS];

export function createArena(o) {
  const { s, root, panel, closePanel, toast, ping, save, hud, trophy, addRenown, fur, tailsN } = o;
  const st = (s.arena ||= {});
  st.beat ??= {};
  st.best ??= {};
  st.gauntlet ??= 0;

  let activeEl = null;

  function fight(id, gauntletIdx = -1, list = ARENA_CHAMPS) {
    closePanel();
    const B = BOSSES[id];
    if (!B) return;

    const el = document.createElement("div");
    el.className = "rm rm-fight";
    el.tabIndex = 0;
    el.innerHTML = `<div class="rm-top"><strong class="rm-place">Astral Arena · ${esc(B.name)}</strong><span class="rm-goal">${gauntletIdx >= 0 ? `Gauntlet Round ${gauntletIdx + 1}/${list.length}` : esc(B.intro)}</span><button class="btn btn-sm rm-leave" type="button">Forfeit <kbd>Esc</kbd></button></div><canvas class="rm-c"></canvas>`;
    root.appendChild(el);
    activeEl = el;

    const c = el.querySelector(".rm-c"), g = c.getContext("2d");
    const keys = new Set();
    let alive = true, raf = 0, last = performance.now(), cw = 800, ch = 500;
    const resize = () => { const r = el.getBoundingClientRect(); cw = c.width = Math.max(320, r.width); ch = c.height = Math.max(240, r.height - 44); };
    const ro = new ResizeObserver(resize); ro.observe(el); resize();

    const cleanup = () => {
      if (!alive) return;
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("keyup", onUp, true);
      el.remove();
      activeEl = null;
      root.focus({ preventScroll: true });
    };

    const boss = startBoss(id, {
      ping,
      fox: (a, x, y, d, step, m, t) => drawFox(a, x, y, d, step, fur(), tailsN(), s.hat, t, m),
      end: (won, secs) => {
        cleanup();
        if (won === undefined) return;
        if (!won) {
          toast(`${B.name} defeated you. ${B.lose}`);
          return board();
        }
        const first = !st.beat[id];
        st.beat[id] = (st.beat[id] || 0) + 1;
        st.best[id] = Math.min(st.best[id] || 1e9, Math.round(secs));
        if (first) {
          s.mon += 300;
          trophy(B.hat, B.furn);
          addRenown(150);
          toast(`Victory! Won ${B.hatName} & ${B.furnName}! (+300 mon)`);
        } else {
          s.mon += 90;
          addRenown(40);
          toast(`${B.name} defeated in ${Math.round(secs)}s! (+90 mon)`);
        }
        save(); hud();
        if (gauntletIdx >= 0) {
          if (gauntletIdx + 1 < list.length) {
            return fight(list[gauntletIdx + 1], gauntletIdx + 1, list);
          }
          const isBw = list === BW_CHAMPS, isInc = list === INC_CHAMPS, isBr = list === BR_CHAMPS, isWf = list === WF_CHAMPS;
          st.gauntlet++;
          if (isBw) st.bwGauntlet = (st.bwGauntlet || 0) + 1;
          if (isInc) st.incGauntlet = (st.incGauntlet || 0) + 1;
          if (isBr) st.brGauntlet = (st.brGauntlet || 0) + 1;
          if (isWf) st.wfGauntlet = (st.wfGauntlet || 0) + 1;
          s.mon += (isInc || isBr || isWf) ? 2500 : isBw ? 2000 : 1000;
          addRenown((isInc || isBr || isWf) ? 600 : isBw ? 500 : 300);
          save(); hud();
          toast(isWf ? "WINTERFEST SOLSTICE GAUNTLET CLEARED! +2,500 mon and +600 Renown!" : isBr ? "BACKROOMS GAUNTLET CLEARED! +2,500 mon and +600 Renown!" : isInc ? "INCARNATE GAUNTLET CLEARED! +2,500 mon and +600 Renown!" : isBw ? "BLACKWOOD GAUNTLET CLEARED! +2,000 mon and +500 Renown!" : "GRAND GAUNTLET CLEARED! +1,000 mon and +300 Renown!");
        }
        board();
      },
    });

    const onKey = (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      e.stopPropagation();
      if (k === "Escape") { e.preventDefault(); cleanup(); board(); return; }
      if (["w", "a", "s", "d", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Shift"].includes(k)) { e.preventDefault(); keys.add(k); }
    };
    const onUp = (e) => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("keyup", onUp, true);
    el.querySelector(".rm-leave").onclick = () => { cleanup(); board(); };

    const frame = (now) => {
      if (!alive) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const ax = (keys.has("d") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("a") || keys.has("ArrowLeft") ? 1 : 0);
      const ay = (keys.has("s") || keys.has("ArrowDown") ? 1 : 0) - (keys.has("w") || keys.has("ArrowUp") ? 1 : 0);
      boss.update(dt, ax, ay, keys.has("Shift"), now);
      boss.draw(g, cw, ch, now, false);
      raf = requestAnimationFrame(frame);
    };
    el.focus({ preventScroll: true });
    raf = requestAnimationFrame(frame);
  }

  function board() {
    const done = ALL_CHAMPS.filter((id) => st.beat[id]).length;
    panel("Astral Arena", `<p class="muted">Challenge the Astral & Blackwood Champions individually or clear a Gauntlet in one run. Cleared: <strong>${done}/${ALL_CHAMPS.length}</strong> · Gauntlets won: <strong>${st.gauntlet}</strong></p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
        <button class="btn btn-accent" type="button" id="ar-gauntlet" style="white-space:normal;max-width:100%">Astral Gauntlet (${ARENA_CHAMPS.length} Champions · +1,000 mon)</button>
        <button class="btn btn-accent" type="button" id="ar-bw-gauntlet" style="white-space:normal;max-width:100%">Blackwood Gauntlet (${BW_CHAMPS.length} Champions · +2,000 mon)</button>
        <button class="btn btn-accent" type="button" id="ar-inc-gauntlet" style="white-space:normal;max-width:100%">Incarnate Gauntlet (${INC_CHAMPS.length} Champions · +2,500 mon)</button>
        <button class="btn btn-accent" type="button" id="ar-br-gauntlet" style="white-space:normal;max-width:100%">Backrooms Gauntlet (${BR_CHAMPS.length} Champions · +2,500 mon)</button>
        <button class="btn btn-accent" type="button" id="ar-wf-gauntlet" style="white-space:normal;max-width:100%">Winterfest Solstice Gauntlet (${WF_CHAMPS.length} Champions · +2,500 mon)</button>
      </div>
      <div class="se-mkt">${ALL_CHAMPS.map((id) => {
        const B = BOSSES[id], best = st.best[id];
        return `<div class="se-good${st.beat[id] ? " cheap" : ""}"><span><strong>${esc(B.name)}</strong><small>${esc(B.hatName)} & ${esc(B.furnName)} · ${best ? `Best ${best}s` : "Unbeaten"}</small></span><button class="btn btn-accent" type="button" data-ar="${id}">${st.beat[id] ? "Rematch" : "Challenge"}</button></div>`;
      }).join("")}</div>`, (e) => {
      e.querySelector("#ar-gauntlet").onclick = () => fight(ARENA_CHAMPS[0], 0, ARENA_CHAMPS);
      e.querySelector("#ar-bw-gauntlet").onclick = () => fight(BW_CHAMPS[0], 0, BW_CHAMPS);
      e.querySelector("#ar-inc-gauntlet").onclick = () => fight(INC_CHAMPS[0], 0, INC_CHAMPS);
      e.querySelector("#ar-br-gauntlet").onclick = () => fight(BR_CHAMPS[0], 0, BR_CHAMPS);
      e.querySelector("#ar-wf-gauntlet").onclick = () => fight(WF_CHAMPS[0], 0, WF_CHAMPS);
      e.querySelectorAll("[data-ar]").forEach((b) => (b.onclick = () => fight(b.dataset.ar)));
    });
  }

  return { board, fight, state: st, get active() { return !!activeEl; } };
}
