// Brask Clocktower: align 3 brass gears to target positions + daily chime check-in for mon and Renown.
import { today } from "../util.js";

export function createClocktower(o) {
  const { s, panel, toast, ping, save, hud, addRenown } = o;
  const st = (s.clocktower ||= {});
  st.solves ||= 0;
  st.chimeDay ||= "";

  let puzzle = null, focusRotation = "";

  function startPuzzle() {
    focusRotation = "";
    puzzle = {
      gears: [0, 1, 2].map(() => Math.floor(Math.random() * 6)),
      target: [0, 1, 2].map(() => Math.floor(Math.random() * 6)),
      moves: 0,
      over: false,
      result: "",
    };
    if (puzzle.gears.every((v, i) => v === puzzle.target[i])) puzzle.gears[0] = (puzzle.gears[0] + 1) % 6;
    open(true);
  }

  function open(newPuzzle = false) {
    const canChime = st.chimeDay !== today();
    let body = "";

    if (!puzzle) {
      body = `
        <p class="muted">Synchronize the three brass gears of Brask's clocktower (0–5) to match the target chime. Solving awards <strong>55 mon</strong> &amp; <strong>+25 Renown</strong>!</p>
        <p>Clocktowers synchronized: <strong>${st.solves}</strong></p>
        <div class="px-row">
          <button type="button" class="btn btn-accent" id="ct-go">Align Gears</button>
          <button type="button" class="btn" id="ct-chime" ${canChime ? "" : "disabled"}>${canChime ? "Daily Chime (+20 mon)" : "Chimed Today ✓"}</button>
        </div>`;
    } else {
      const rows = [0, 1, 2].map((i) =>
        `<div class="se-good">
          <span><strong>Gear ${i + 1}</strong><small>Position ${puzzle.gears[i]}, target ${puzzle.target[i]}. ${puzzle.gears[i] === puzzle.target[i] ? "Aligned." : "Needs adjustment."}</small></span>
          <div style="display:flex;gap:6px">
            <button type="button" class="btn btn-sm" data-rot="${i}:-1" aria-label="Turn gear ${i + 1} back" aria-describedby="ct-status" ${newPuzzle && i === 0 || focusRotation === `${i}:-1` ? "data-refocus" : ""} ${puzzle.over ? "disabled" : ""}>−1</button>
            <button type="button" class="btn btn-sm btn-accent" data-rot="${i}:1" aria-label="Turn gear ${i + 1} forward" aria-describedby="ct-status" ${focusRotation === `${i}:1` ? "data-refocus" : ""} ${puzzle.over ? "disabled" : ""}>+1</button>
          </div>
        </div>`
      ).join("");

      body = `
        <p class="muted">Moves: <strong>${puzzle.moves}/12</strong> · Rotating Gear 1 nudges Gear 2; rotating Gear 2 nudges Gear 3.</p>
        <p id="ct-status" role="status" aria-live="polite" aria-atomic="true" tabindex="0" ${puzzle.over ? "data-refocus" : ""}>
          ${puzzle.result || puzzle.gears.map((position, i) => `Gear ${i + 1}: ${position} of target ${puzzle.target[i]}.`).join(" ")}
        </p>
        <div class="se-mkt" role="group" aria-label="Clock gears" style="margin:10px 0">${rows}</div>
        ${puzzle.over ? `<button type="button" class="btn btn-accent" id="ct-go">New Alignment</button>` : ""}`;
    }

    panel("Brask Clocktower", body, (e) => {
      focusRotation = "";
      const go = e.querySelector("#ct-go");
      if (go) go.onclick = startPuzzle;

      const ch = e.querySelector("#ct-chime");
      if (ch) ch.onclick = () => {
        if (st.chimeDay === today()) return;
        st.chimeDay = today();
        s.mon += 20;
        addRenown?.(15);
        ping("done");
        toast("The Brask bell chimes three seconds behind noon! +20 mon & +15 Renown.");
        save(); hud(); open();
      };

      e.querySelectorAll("[data-rot]").forEach((b) => {
        b.onclick = () => {
          if (!puzzle || puzzle.over) return;
          const [idx, dir] = b.dataset.rot.split(":").map(Number);
          focusRotation = b.dataset.rot;
          puzzle.moves++;
          puzzle.gears[idx] = (puzzle.gears[idx] + dir + 6) % 6;
          if (idx === 0) puzzle.gears[1] = (puzzle.gears[1] + dir + 6) % 6;
          if (idx === 1) puzzle.gears[2] = (puzzle.gears[2] + dir + 6) % 6;
          ping("blip");

          if (puzzle.gears.every((v, i) => v === puzzle.target[i])) {
            puzzle.over = true;
            st.solves++;
            s.mon += 55;
            addRenown?.(25);
            ping("done");
            puzzle.result = `Clocktower synchronized in ${puzzle.moves} moves. You earned 55 mon and 25 Renown.`;
            save(); hud();
          } else if (puzzle.moves >= 12) {
            puzzle.over = true;
            puzzle.result = "Out of moves. Choose New Alignment to try again.";
          }
          open();
        };
      });
    });
  }

  return { open: () => open(), state: st };
}
