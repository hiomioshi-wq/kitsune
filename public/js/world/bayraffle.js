// Moonwake Raffle: five tickets a day at Town Hall, drawn at sunrise.
const TICKET = 40, MAX = 5, POOL = 40;
const hash = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; }, rngFor = (k) => { let h = hash(k); return () => { h = (Math.imul(h ^ (h >>> 13), 1274126177) + 7) >>> 0; return h / 4294967296; }; };
export const winNum = (d) => Math.floor(rngFor("raffle-" + d)() * POOL) + 1;
export function ensureRaffle(b) {
  const record = (v) => v && typeof v === "object" && !Array.isArray(v);
  const cleanTickets = (v) => Array.isArray(v) ? v.filter(Number.isFinite).slice(0, MAX).map((n) => Math.max(0, Math.floor(n))) : [];
  const r = record(b.raffle) ? b.raffle : (b.raffle = { d: "", t: [], news: "" });
  const d = new Date().toDateString();
  if (r.d !== d) {
    if (typeof r.d === "string" && r.d) { r.last = r.d; r.lastT = cleanTickets(r.t); r.past = 1; }
    else r.past = 0;
    r.d = d;
    r.t = [];
    r.lastSettled = 0;
  } else r.t = cleanTickets(r.t);
  r.lastT = cleanTickets(r.lastT);
  r.last = typeof r.last === "string" ? r.last : "";
  r.past = r.past === 1 ? 1 : 0;
  r.lastSettled = r.lastSettled === 1 ? 1 : 0;
  r.news = typeof r.news === "string" ? r.news : "";
  return r;
}
export function settleRaffle(b) { const r = ensureRaffle(b); if (!r.past) return r.news || ""; r.past = 0; r.lastSettled = 1; const w = winNum(r.last), nums = (r.lastT || []).map((n) => (n % POOL) + 1), hits = nums.filter((n) => n === w).length, near = nums.filter((n) => { const d = Math.abs(n - w); return n !== w && (d <= 2 || d >= POOL - 2); }).length; let prize = 0, news = []; if (hits) { prize = 1500 + (hits - 1) * 800; news.push(`${hits} exact hit${hits > 1 ? "s" : ""}: +${prize} shells and a Star Egg!`); b.eggs ||= []; const id = `e${b.nid++}`; b.eggs.push({ id, t: "star", have: 0 }); b.egg ||= id; b.t.raffleWon = (b.t.raffleWon || 0) + 1; } else if (near) { prize = near * 90; news.push(`${near} near miss${near > 1 ? "es" : ""}: +${prize} shells consolation.`); } if (prize) { b.shells += prize; b.t.earned = (b.t.earned || 0) + prize; } r.news = news.join(" ") || `Yesterday's draw: number ${w}. No luck this time.`; return r.news; }
export function rafflePage(ctx) { const { b, page, esc, ping, save, checkGoals } = ctx, r = ensureRaffle(b); const news = settleRaffle(b); const mine = r.t.map((n) => (n % POOL) + 1); page("Moonwake Raffle", `<p class="muted">Forty shells a ticket, five a day. The winning number is drawn at sunrise. Exact hit: 1500 shells and a Star Egg. Within two: 90 shells each.</p>${news ? `<p class="by-new">${esc(news)}</p>` : ""}<h3>Today's draw</h3><div class="ca-days"><div><small>Number</small><b>??</b></div><div><small>Drawn at</small><b>sunrise</b></div><div><small>Your tickets</small><b>${r.t.length}/${MAX}</b></div></div>${r.t.length ? `<div class="by-list">${mine.map((n) => `<div><i>🎟️</i><span><strong>Ticket ${(n <= 9 ? "0" : "") + n}</strong><small>Crossed flippers</small></span></div>`).join("")}</div>` : ""}<button class="btn btn-accent" type="button" id="rf-buy" ${r.t.length >= MAX || b.shells < TICKET ? "disabled" : ""}>Buy a ticket — ${TICKET} shells</button><p class="muted">Tomorrow's draw happens while you're away. Come back to Town Hall to hear the news.</p>`, (e) => (e.querySelector("#rf-buy").onclick = () => { if (r.t.length >= MAX || b.shells < TICKET) return; b.shells -= TICKET; r.t.push(++b.nid); save(); ping("choice"); rafflePage(ctx); })); }
