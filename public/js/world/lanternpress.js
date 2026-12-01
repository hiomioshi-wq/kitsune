// Lantern Printing Press: typeset regional gazettes + daily ink stamp for mon and Renown.
import { esc, today } from "../util.js";

export function gazetteHeadline(s) {
  const bits = [];
  const derbyWins = Object.keys(s.derby?.wins || {}).length;
  const litN = Object.keys(s.lit || {}).length;
  const fishN = Object.keys(s.fish || {}).length;
  if (derbyWins) bits.push(`Local fox wins ${derbyWins} Fox Derby course${derbyWins > 1 ? "s" : ""}`);
  if ((s.roulette?.wins || 0) > 0) bits.push(`takes ${s.roulette.best || 50} mon at Foxfire Roulette`);
  if ((s.taxUpgrades || []).length) bits.push(`funds ${s.taxUpgrades.length} Foxhold civic upgrade${s.taxUpgrades.length > 1 ? "s" : ""}`);
  if (fishN) bits.push(`logs ${fishN} fish species`);
  if (litN) bits.push(`lights ${litN} Country Lantern${litN > 1 ? "s" : ""}`);
  const bwRooms = Object.keys(s.realm?.blackwood?.visited || {}).length;
  const seaIslands = Object.keys(s.sea?.islands || {}).length;
  if (bwRooms >= 10) bits.push(`charts ${bwRooms} Blackwood halls`);
  if (seaIslands) bits.push(`maps ${seaIslands} Ocean Island${seaIslands > 1 ? "s" : ""}`);
  if (s.realm?.cinderbell?.beat?.ash_auditor) bits.push("rings Cinderbell's Seventh Bell");
  if (s.realm?.bureau?.beat?.unfiled_thursday) bits.push("files Brask's 1840 Thursday");
  if (s.realm?.dreadco?.beat?.fear_of_fear) bits.push("records zero screams at DreadCo");
  if (s.realm?.["midnight-switchboard"]?.beat?.trunk19_echo) bits.push("unplugs Trunk 19");
  if (s.gazetteExtra) bits.push(s.gazetteExtra);
  return bits.length ? `Kitsune Gazette: “${bits.slice(0, 3).join(", ")}!”` : "Kitsune Gazette: “Quiet morning in Foxhold — lanterns burn steady.”";
}

const EDITIONS = [
  { title: "Foxhold Morning Post", blocks: ["Lanterns", "Lit", "Early"] },
  { title: "Saltwick Tide Sheet", blocks: ["Harbor", "Fog", "Clears"] },
  { title: "Brask Chime Extra", blocks: ["Clock", "Three", "Late"] },
  { title: "Night Market Flyer", blocks: ["Silk", "Spices", "Arrive"] },
  { title: "The Blackwood Gazette (1983)", blocks: ["East", "Stairwell", "Hungry"] },
  { title: "Meridian Thermal Bulletin", blocks: ["Four", "Hundred", "Days"] },
  { title: "Moonwake Regatta Extra", blocks: ["Gull", "Edged", "Out"] },
  { title: "High Seas Lloyd's Sheet", blocks: ["Twelve", "Islands", "Charted"] },
  { title: "Cinderbell Caldera Extra", blocks: ["Seventh", "Bell", "Rings"] },
  { title: "Bureau of Small Delays Gazette", blocks: ["Missing", "Minute", "Returned"] },
  { title: "Gloam Corporate Memo", blocks: ["Zero", "Screams", "Logged"] },
  { title: "Midnight Exchange Sheet", blocks: ["Trunk", "Nineteen", "Unplugged"] },
  { title: "Cradle Bay Tide Sheet", blocks: ["Almanac", "Written", "True"] },
];

export function createLanternPress(o) {
  const { s, panel, toast, ping, save, hud, addRenown } = o;
  const st = (s.lanternPress ||= {});
  st.printed ||= 0;
  st.inkDay ||= "";

  let job = null;

  function canPrintToday() {
    const day = today();
    if (st.printDay !== day) { st.printDay = day; st.printN = 0; }
    return (st.printN || 0) < 5;
  }

  function startPrint() {
    if (!canPrintToday()) return;
    const ed = EDITIONS[Math.floor(Math.random() * EDITIONS.length)];
    const tray = [...ed.blocks].sort(() => Math.random() - 0.5);
    if (tray.every((w, i) => w === ed.blocks[i])) [tray[0], tray[1]] = [tray[1], tray[0]];
    job = { ed, tray, picked: [], done: false, result: "" };
    open("lp-review");
  }

  function open(focus = "") {
    const canInk = st.inkDay !== today();
    const canPrint = canPrintToday();
    let body = "";

    const headline = gazetteHeadline(s);
    if (!job) {
      body = `
        <div class="hint" style="margin-bottom:10px"><strong>📰 Today's Front Page</strong><br>${esc(headline)}</div>
        <p class="muted">Set wooden type blocks in the right headline order to print a fresh edition. Each print run pays <strong>50 mon</strong> &amp; <strong>+20 Renown</strong> (up to 5/day).</p>
        <p>Editions printed: <strong>${st.printed}</strong> · Today: <strong>${st.printN}/5</strong></p>
        <div class="px-row">
          <button type="button" class="btn btn-accent" id="lp-go" ${canPrint ? "" : "disabled"}>${canPrint ? "Set Type" : "Press Resting Today"}</button>
          <button type="button" class="btn" id="lp-ink" ${canInk ? "" : "disabled"}>${canInk ? "Daily Ink Stamp (+20 mon)" : "Stamped Today ✓"}</button>
        </div>`;
    } else {
      body = `
        <p class="muted">Edition: <strong>${esc(job.ed.title)}</strong>. Arrange ${job.ed.blocks.length} words, then review and print.</p>
        <h3 class="h3">Headline draft</h3>
        <p id="lp-review" tabindex="0" ${job.picked.length ? 'aria-describedby="lp-words"' : ""}>${job.picked.length} of ${job.ed.blocks.length} words placed.</p>
        ${job.picked.length ? `<ol class="wd-list" id="lp-words">${job.picked.map((word) => `<li>${esc(word)}</li>`).join("")}</ol>` : ""}
        ${job.done ? `<p id="lp-result" class="hint" tabindex="0">${esc(job.result)}</p>` : ""}
        <div class="px-row" role="group" aria-label="Available words">
          ${job.tray.map((word, index) => `<button type="button" class="btn btn-accent" data-lp="${index}" aria-describedby="lp-review" ${job.done || job.picked.includes(word) ? "disabled" : ""}>${esc(word)}</button>`).join("")}
        </div>
        <div class="px-row">
          ${job.done ? `<button type="button" class="btn" id="lp-go" ${canPrint ? "" : "disabled"}>${canPrint ? "Next Edition" : "Press Resting Today"}</button>` : `
          <button type="button" class="btn" id="lp-undo" ${job.picked.length ? "" : "disabled"}>Remove last word</button>
          <button type="button" class="btn btn-accent" id="lp-print" ${job.picked.length ? 'aria-describedby="lp-words"' : ""} ${job.picked.length === job.ed.blocks.length ? "" : "disabled"}>Print headline</button>`}
        </div>`;
    }

    panel("Lantern Printing Press", body, (e) => {
      const go = e.querySelector("#lp-go");
      if (go) go.onclick = startPrint;

      const ink = e.querySelector("#lp-ink");
      if (ink) ink.onclick = () => {
        if (st.inkDay === today()) return;
        st.inkDay = today();
        s.mon += 20;
        addRenown?.(15);
        ping("done");
        toast("Fresh midnight ink rolled onto the press! +20 mon & +15 Renown.");
        save(); hud(); open();
      };

      if (focus) e.querySelector("#" + focus)?.setAttribute("data-refocus", "");
      const undo = e.querySelector("#lp-undo");
      if (undo) undo.onclick = () => {
        if (!job || job.done || !job.picked.length) return;
        job.picked.pop();
        open(job.picked.length ? "lp-undo" : "lp-review");
      };

      e.querySelectorAll("[data-lp]").forEach((button) => {
        button.onclick = () => {
          if (!job || job.done) return;
          const word = job.tray[Number(button.dataset.lp)];
          if (!word || job.picked.includes(word)) return;
          job.picked.push(word);
          ping("blip");
          open(job.picked.length === job.ed.blocks.length ? "lp-print" : "lp-review");
        };
      });

      const print = e.querySelector("#lp-print");
      if (print) print.onclick = () => {
        if (!job || job.done || job.picked.length !== job.ed.blocks.length || !canPrintToday()) return;
        job.done = true;
        if (job.picked.every((word, index) => word === job.ed.blocks[index])) {
          st.printed++;
          st.printN++;
          s.mon += 50;
          addRenown?.(20);
          job.result = `Printed ${job.ed.title}. You earned 50 mon and 20 Renown.`;
          ping("done");
          save(); hud();
        } else {
          job.result = "The headline came out in the wrong order. Start a new edition to try again.";
          ping("close");
        }
        open("lp-result");
      };
    });
  }

  return { open: () => open() };
}
