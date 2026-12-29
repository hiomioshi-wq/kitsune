// Kitsune Browser — Wave 3 Research & Polish Helpers
// (Citations Generator, Article Outline/Stats, Regex Tester, Text Diff)

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ---------- Citation Generator ----------
export function buildCitations({ title = "Untitled", url = "", host = "" }) {
  const cleanTitle = String(title || "Untitled").replace(/\s+/g, " ").trim();
  const cleanHost = host || (() => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return "Web"; } })();
  const now = new Date();
  const year = now.getFullYear();
  const iso = now.toISOString().slice(0, 10);
  const mlaDate = now.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
  const apaDate = now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const key = `${cleanHost.replace(/[^a-z0-9]/gi, "").slice(0, 12)}${year}`.toLowerCase() || `ref${year}`;

  return [
    { label: "APA 7", text: `${cleanHost}. (${year}, ${apaDate.replace(`, ${year}`, "")}). ${cleanTitle}. ${url}` },
    { label: "MLA 9", text: `"${cleanTitle}." ${cleanHost}, ${mlaDate}, ${url}.` },
    { label: "Chicago", text: `${cleanHost}. "${cleanTitle}." Accessed ${apaDate}. ${url}.` },
    { label: "Markdown", text: `[${cleanTitle}](${url})` },
    { label: "BibTeX", text: `@online{${key},\n  title = {${cleanTitle}},\n  author = {{${cleanHost}}},\n  year = {${year}},\n  url = {${url}},\n  urldate = {${iso}}\n}` },
  ];
}

// ---------- Key Terms Extractor ----------
const STOP_WORDS = new Set([
  "the", "and", "for", "that", "this", "with", "from", "your", "have", "are", "was", "were", "not", "but",
  "you", "can", "will", "about", "into", "more", "than", "their", "they", "them", "been", "has", "had",
  "also", "when", "what", "which", "would", "could", "should", "there", "here", "one", "all", "its", "out",
  "our", "his", "her", "she", "him", "some", "other", "only", "over", "after", "before", "such", "many",
  "much", "most", "very", "just", "like", "time", "page", "site", "web", "new", "use", "used", "using",
]);

export function extractTopTerms(text, limit = 10) {
  const counts = new Map();
  const words = String(text || "").toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
  for (const w of words) {
    if (STOP_WORDS.has(w)) continue;
    counts.set(w, (counts.get(w) || 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([word, count]) => ({ word, count }));
}

// ---------- Line-by-Line Text Diff ----------
export function computeLineDiff(textA, textB) {
  const a = String(textA || "").split("\n");
  const b = String(textB || "").split("\n");
  const max = Math.max(a.length, b.length);
  const rows = [];
  let added = 0, removed = 0;
  for (let i = 0; i < max; i++) {
    const la = a[i];
    const lb = b[i];
    if (la === lb) rows.push({ kind: "same", num: i + 1, text: la ?? "" });
    else {
      if (la !== undefined) { rows.push({ kind: "del", num: i + 1, text: la }); removed++; }
      if (lb !== undefined) { rows.push({ kind: "add", num: i + 1, text: lb }); added++; }
    }
  }
  return { rows, added, removed };
}

// ---------- Safe Regex Highlighter ----------
export function runRegexTest(pattern, flags, sample) {
  if (!pattern) return { ok: true, count: 0, html: esc(sample || ""), matches: [] };
  const safeFlags = flags.includes("g") ? flags : flags + "g";
  const re = new RegExp(pattern, safeFlags);
  const matches = [];
  let html = "";
  let lastIdx = 0;
  let m;
  let guard = 0;
  while ((m = re.exec(sample)) !== null && guard++ < 250) {
    html += esc(sample.slice(lastIdx, m.index));
    html += `<mark class="kf-hit active">${esc(m[0])}</mark>`;
    matches.push({ idx: m.index, text: m[0], groups: m.slice(1) });
    lastIdx = m.index + m[0].length;
    if (m[0].length === 0) re.lastIndex++;
  }
  html += esc(sample.slice(lastIdx));
  return { ok: true, count: matches.length, html, matches };
}
