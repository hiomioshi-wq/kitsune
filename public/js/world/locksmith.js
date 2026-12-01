// The Locksmith: work out a four-pin combination from the clicks the lock gives back.
import { dailyHouse, seeded } from "./puzzlekit.js";

export const PINS = 4;
export const TRIES = 8;
export const CUTS = [
  { name: "Crescent", icon: "🌙" },
  { name: "Leaf", icon: "🍃" },
  { name: "Flame", icon: "🔥" },
  { name: "Drop", icon: "💧" },
  { name: "Star", icon: "⭐" },
  { name: "Shell", icon: "🐚" },
];

export function secretFor(day) {
  const random = seeded(`locksmith:${day}`);
  return Array.from({ length: PINS }, () => Math.floor(random() * CUTS.length));
}

/** { set: right cut in the right pin, loose: right cut in another pin }. */
export function judge(secret, guess) {
  let set = 0;
  const spare = [], rest = [];
  secret.forEach((cut, i) => { if (guess[i] === cut) set++; else { spare.push(cut); rest.push(guess[i]); } });
  let loose = 0;
  for (const cut of rest) {
    const at = spare.indexOf(cut);
    if (at >= 0) { spare.splice(at, 1); loose++; }
  }
  return { set, loose };
}

export function createLocksmith(o) {
  const { panel, toast, ping, save } = o;
  const house = dailyHouse(o, { key: "locksmith", hat: "locksmithcap", furn: "keycabinet", fresh: () => ({ rows: [], pick: [], over: "" }) });
  let note = "";

  function open(afterGuess = false) {
    const run = house.run();
    const secret = secretFor(house.st.day);
    // A saved pick may hold null for an empty pin.
    run.pick = Array.from({ length: PINS }, (_, i) => run.pick[i] ?? undefined);
    const slots = run.pick.map((cut, i) => `<label>Pin ${i + 1}
      <select class="field" data-key="pin${i}" data-pin="${i}">
        <option value="">Empty</option>${CUTS.map(({ name }, value) => `<option value="${value}" ${cut === value ? "selected" : ""}>${name}</option>`).join("")}
      </select></label>`).join("");
    const keys = CUTS.map((c, i) => `<button type="button" class="btn" data-key="cut${i}" data-cut="${i}" ${note ? 'aria-describedby="lock-result"' : ""} ${run.over ? "disabled" : ""} ${i === 0 && afterGuess ? "data-refocus" : ""}><span aria-hidden="true">${c.icon}</span> ${c.name}</button>`).join("");
    const history = run.rows.map((row, i) => {
      const r = judge(secret, row);
      return `<li style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:4px 0"><small style="width:18px">${i + 1}</small><span>${row.map((c) => CUTS[c].name).join(", ")}</span><span class="pill">${r.set} set</span><span class="pill">${r.loose} loose</span></li>`;
    }).join("");

    panel(`Foxhold Locksmith · ${house.st.solves} lock${house.st.solves === 1 ? "" : "s"} opened`, `
      <p class="muted">Today's lock has ${PINS} pins, and cuts may repeat. <strong>Set</strong> means a cut is in the right pin. <strong>Loose</strong> means it belongs in a different pin. You have ${TRIES} tries.</p>
      ${history ? `<ol style="list-style:none;padding:0;margin:8px 0">${history}</ol>` : ""}
      ${run.over ? `<p class="hint" tabindex="-1" data-refocus>${run.over === "open" ? "The lock is open." : `The lock held. It was ${secret.map((c) => CUTS[c].name).join(", ")}. A new one arrives tomorrow.`}</p>` : `
        <div class="locksmith-pins" role="group" aria-label="Pin settings">${slots}</div>
        <div class="chips" role="group" aria-label="Fill the next empty pin" style="justify-content:center">${keys}</div>
        <div class="chips" style="justify-content:center;margin-top:10px"><button type="button" class="btn btn-accent" data-key="try" ${run.pick.every((c) => c !== undefined) ? "" : "disabled"}>Turn the key</button><span class="pill">${TRIES - run.rows.length} tries left</span></div>`}
      ${note ? `<p class="hint" id="lock-result">${note}</p>` : ""}
    `, (e) => {
      e.querySelectorAll("[data-cut]").forEach((b) => (b.onclick = () => {
        const at = run.pick.findIndex((c) => c === undefined);
        if (at < 0) return toast("All four pins are filled. Choose Empty in a pin to clear it.");
        run.pick[at] = +b.dataset.cut;
        ping("blip");
        save();
        open();
      }));
      e.querySelectorAll("[data-pin]").forEach((select) => {
        select.onchange = () => {
          run.pick[+select.dataset.pin] = select.value === "" ? undefined : +select.value;
          save();
          open();
        };
      });
      const turn = e.querySelector('[data-key="try"]');
      if (turn) turn.onclick = () => {
        if (run.pick.some((c) => c === undefined)) return;
        const guess = [...run.pick];
        run.rows.push(guess);
        run.pick = Array(PINS).fill(undefined);
        const r = judge(secret, guess);
        if (r.set === PINS) {
          run.over = "open";
          note = house.reward(60 + (TRIES - run.rows.length) * 10, 20, `Opened in ${run.rows.length} ${run.rows.length === 1 ? "try" : "tries"}.`);
        } else if (run.rows.length >= TRIES) {
          run.over = "shut";
          note = "";
          ping("choice");
        } else {
          note = `${r.set} set, ${r.loose} loose.`;
          ping("choice");
        }
        save();
        open(true);
      };
    });
  }

  return { open: () => { note = ""; open(); }, state: house.st };
}
