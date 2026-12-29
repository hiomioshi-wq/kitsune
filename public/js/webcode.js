// Kitsune Browser, v114: tools for code. Every code block on a page gets syntax colours, a language label, a copy
// button and line wrapping; the menu adds a list of a page's code blocks (copy or download each), a JavaScript
// playground that runs in a locked sandbox, a regular-expression tester, a text diff, a Markdown preview, and
// "copy as curl / fetch" for the page's address — plus this round: a JSON→JSON-Schema inferrer, a timestamp
// toolkit (Unix ⇄ ISO, with a "now" button), a regex golf scorer that times a pattern against the page's code
// blocks, and a text table aligner for messy delimited text.
import { $, esc, toast, modal } from "./util.js";

// ---------- a small highlighter (comments, strings, numbers, keywords) ----------
const KW = {
  js: "async await break case catch class const continue debugger default delete do else export extends finally for from function get if import in instanceof let new of return set static super switch this throw try typeof var void while with yield true false null undefined interface type enum implements private public protected readonly as",
  py: "and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield self match case",
  c: "auto break case char const continue default do double else enum extern float for goto if inline int long register return short signed sizeof static struct switch typedef union unsigned void volatile while bool true false nullptr class public private protected namespace template typename using virtual override new delete this throw try catch fn let mut pub impl trait use mod crate match loop where func package go defer chan map range select type var interface struct import return",
  sh: "if then else elif fi for in do done while until case esac function return local export echo exit set unset source alias sudo cd",
  sql: "select from where and or not insert into values update set delete create table drop alter add index primary key foreign references join left right inner outer on group by order having limit offset as distinct union all null is like in between case when then else end count sum avg min max",
  css: "important media supports keyframes import font-face root",
};
const LANG = (cls, text) => {
  const m = (cls || "").match(/(?:language|lang|highlight-source|brush:?)-?\s*([\w+#-]+)/i), l = (m?.[1] || "").toLowerCase();
  if (/^(js|javascript|jsx|ts|tsx|typescript|mjs|json|java|kotlin|swift|dart|scala|csharp|cs|c#|php)$/.test(l)) return l === "json" ? "json" : "js";
  if (/^(py|python|python3|ruby|rb)$/.test(l)) return "py";
  if (/^(c|cpp|c\+\+|h|hpp|rust|rs|go|golang|zig|objc)$/.test(l)) return "c";
  if (/^(sh|bash|zsh|shell|console|powershell|ps1|fish)$/.test(l)) return "sh";
  if (/^(sql|mysql|postgres|postgresql|sqlite)$/.test(l)) return "sql";
  if (/^(css|scss|sass|less)$/.test(l)) return "css";
  if (/^(html|xml|svg|vue|svelte)$/.test(l)) return "html";
  if (/^(yaml|yml|toml|ini)$/.test(l)) return "yaml";
  if (l) return l;
  const t = text.slice(0, 2000);
  if (/^\s*[{[][\s\S]*[}\]]\s*$/.test(t) && /"\s*:/.test(t)) return "json";
  if (/^\s*<[a-z!]/i.test(t)) return "html";
  if (/\bdef \w+\(|^\s*import \w+$|print\(/m.test(t)) return "py";
  if (/^\s*(\$ |sudo |npm |pip |git |cd |curl |brew )/m.test(t)) return "sh";
  if (/\b(SELECT|INSERT|UPDATE|CREATE TABLE)\b/.test(t)) return "sql";
  if (/\b(fn |let mut|impl |#include|func |package main)/.test(t)) return "c";
  if (/\b(const|let|function|=>|import .* from)\b/.test(t)) return "js";
  if (/^[\w.#-][^{]*\{[^}]*:[^}]*\}/m.test(t)) return "css";
  return "";
};
function highlight(text, lang) {
  if (!lang || text.length > 60000) return esc(text);
  if (lang === "html") return esc(text).replace(/(&lt;!--[\s\S]*?--&gt;)|(&lt;\/?)([\w:-]+)|([\w:-]+)(=)(&quot;[^&]*?&quot;|"[^"]*")/g, (m, com, open, tag, attr, eq, val) => com ? `<i class="c">${com}</i>` : open ? `${open}<b class="k">${tag}</b>` : `<b class="a">${attr}</b>${eq}<i class="s">${val}</i>`);
  const kw = new Set((KW[lang === "json" ? "js" : lang === "yaml" ? "py" : lang] || KW.js).split(" "));
  const comment = lang === "py" || lang === "sh" || lang === "yaml" ? "#[^\\n]*" : lang === "sql" ? "--[^\\n]*" : "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/";
  const re = new RegExp(`(${comment})|("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\`(?:\\\\.|[^\`\\\\])*\`)|(\\b\\d[\\d_]*(?:\\.\\d+)?(?:e[+-]?\\d+)?\\b|\\b0x[0-9a-f]+\\b)|([A-Za-z_$][\\w$]*)`, "gi");
  let out = "", last = 0;
  for (const m of text.matchAll(re)) {
    out += esc(text.slice(last, m.index)); last = m.index + m[0].length;
    if (m[1]) out += `<i class="c">${esc(m[1])}</i>`;
    else if (m[2]) out += `<i class="s">${esc(m[2])}</i>`;
    else if (m[3]) out += `<i class="n">${esc(m[3])}</i>`;
    else out += kw.has(lang === "sql" ? m[4].toLowerCase() : m[4]) ? `<b class="k">${esc(m[4])}</b>` : /^[A-Z][a-z]/.test(m[4]) ? `<span class="t">${esc(m[4])}</span>` : text[last] === "(" ? `<span class="f">${esc(m[4])}</span>` : esc(m[4]);
  }
  return out + esc(text.slice(last));
}
const EXT = { js: "js", py: "py", c: "c", sh: "sh", sql: "sql", css: "css", html: "html", json: "json", yaml: "yaml" };

const STYLE = `.kbc-wrap{position:relative}.kbc-bar{position:absolute;top:4px;right:4px;display:flex;gap:4px;opacity:.15;transition:opacity .15s;z-index:2}.kbc-wrap:hover .kbc-bar,.kbc-bar:focus-within{opacity:1}
.kbc-bar button,.kbc-bar span{font:11px/1 system-ui,sans-serif;padding:4px 7px;border-radius:5px;border:1px solid #8886;background:#fffd;color:#222;cursor:pointer}.kbc-bar span{cursor:default;opacity:.8}
pre.kbc-hl i.c{color:#6a737d;font-style:italic}pre.kbc-hl i.s{color:#22863a;font-style:normal}pre.kbc-hl i.n{color:#005cc5;font-style:normal}pre.kbc-hl b.k{color:#d73a49;font-weight:600}pre.kbc-hl b.a{color:#6f42c1;font-weight:400}pre.kbc-hl span.t{color:#6f42c1}pre.kbc-hl span.f{color:#e36209}
.kb-dark pre.kbc-hl i.s,:host(.kb-dark) pre.kbc-hl i.s{color:#85e89d}:host(.kb-dark) pre.kbc-hl b.k{color:#f97583}:host(.kb-dark) pre.kbc-hl i.n{color:#79b8ff}:host(.kb-dark) pre.kbc-hl span.t{color:#b392f0}:host(.kb-dark) pre.kbc-hl span.f{color:#ffab70}
pre.kbc-wrapped,pre.kbc-wrapped code{white-space:pre-wrap!important;word-break:break-word}`;

// ---------- on every page ----------
const coloursOn = () => localStorage.getItem("kitsune.codeColours") !== "0";
export function enhance(root) {
  if (!root?.querySelectorAll) return;
  if (!root.querySelector("#kbc-style")) { const s = document.createElement("style"); s.id = "kbc-style"; s.textContent = STYLE; (root.querySelector(".kb-html") || root).append(s); }
  const pres = [...root.querySelectorAll("pre")].filter((p) => !p.dataset.kbc && (p.textContent || "").trim().length > 2).slice(0, 300);
  for (const pre of pres) {
    pre.dataset.kbc = "1";
    const code = pre.querySelector("code") || pre, text = code.textContent || "";
    const lang = LANG(`${code.className} ${pre.className} ${pre.parentElement?.className || ""}`, text);
    pre.dataset.kbcLang = lang;
    const coloured = code.querySelector("span[class], b, i, em, strong");
    if (coloursOn() && !coloured && lang && lang !== "text") { code.innerHTML = highlight(text, lang); pre.classList.add("kbc-hl"); }
    const wrap = document.createElement("div"); wrap.className = "kbc-wrap"; pre.replaceWith(wrap); wrap.append(pre);
    const bar = document.createElement("div"); bar.className = "kbc-bar";
    bar.innerHTML = `${lang ? `<span>${esc(lang)}</span>` : ""}<button type="button" data-k="wrap" title="Wrap long lines">wrap</button><button type="button" data-k="copy">copy</button>`;
    bar.onclick = async (e) => {
      const k = e.target.closest("button")?.dataset.k; if (!k) return; e.preventDefault(); e.stopPropagation();
      if (k === "wrap") pre.classList.toggle("kbc-wrapped");
      if (k === "copy") { try { await navigator.clipboard.writeText(text.replace(/\n$/, "")); e.target.textContent = "copied ✓"; setTimeout(() => (e.target.textContent = "copy"), 1400); } catch { toast("Couldn't copy. Select the code instead."); } }
    };
    wrap.append(bar);
  }
}
const blocks = (root) => [...(root?.querySelectorAll("pre") || [])].map((p) => ({ text: ((p.querySelector("code") || p).textContent || "").replace(/\n$/, ""), lang: p.dataset.kbcLang || LANG((p.querySelector("code") || p).className, p.textContent || "") })).filter((b) => b.text.trim());
const download = (name, text, type = "text/plain") => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); };

// ---------- tools ----------
function playground(initial = "") {
  const m = modal({ title: "JavaScript playground", wide: true, body: `<p class="muted" style="margin-top:0">Runs in a locked sandbox with no access to Kitsune, your data or the page. <kbd>⌘/Ctrl Enter</kbd> runs it.</p>
    <textarea class="field" id="pg-code" spellcheck="false" style="width:100%;min-height:220px;font:13px/1.5 ui-monospace,Menlo,monospace">${esc(initial || 'const words = ["kitsune", "fox", "lantern"];\nconsole.log(words.map((w) => w.toUpperCase()));\nreturn words.length;')}</textarea>
    <div style="display:flex;gap:8px;margin:8px 0"><button class="btn btn-accent" type="button" id="pg-run">Run</button><button class="btn" type="button" id="pg-clear">Clear output</button></div>
    <pre id="pg-out" style="min-height:90px;max-height:260px;overflow:auto;padding:10px;border-radius:8px;background:rgba(127,127,160,.12);font:12.5px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap"></pre>` });
  const out = $("#pg-out", m.root), code = $("#pg-code", m.root); let frame = null, runId = "";
  const onMsg = (e) => { if (!e.data?.kbpg || e.data.id !== runId) return; const { level, text } = e.data; out.insertAdjacentHTML("beforeend", `<span style="color:${level === "error" ? "#e5534b" : level === "warn" ? "#d4a72c" : level === "result" ? "#3fa66a" : "inherit"}">${esc(text)}</span>\n`); out.scrollTop = out.scrollHeight; };
  addEventListener("message", onMsg);
  const run = () => {
    frame?.remove(); out.textContent = ""; runId = Math.random().toString(36).slice(2);
    frame = document.createElement("iframe"); frame.setAttribute("sandbox", "allow-scripts"); frame.style.display = "none";
    const src = JSON.stringify(code.value);
    frame.srcdoc = `<script>const send=(level,a)=>parent.postMessage({kbpg:1,id:"${runId}",level,text:a.map(x=>{try{return typeof x==="string"?x:JSON.stringify(x,null,2)}catch{return String(x)}}).join(" ")},"*");
      ["log","info","warn","error","table"].forEach(k=>{console[k]=(...a)=>send(k==="info"||k==="table"?"log":k,a)});
      addEventListener("error",e=>send("error",[e.message]));addEventListener("unhandledrejection",e=>send("error",["Unhandled: "+(e.reason&&e.reason.message||e.reason)]));
      (async()=>{try{const r=await (new Function("return (async()=>{"+${src}+"\\n})()"))();if(r!==undefined)send("result",["→ ",r])}catch(e){send("error",[e.name+": "+e.message])}})();<\/script>`;
    document.body.append(frame);
    setTimeout(() => { if (frame && !out.textContent) out.textContent = "(no output)"; }, 4000);
  };
  $("#pg-run", m.root).onclick = run; $("#pg-clear", m.root).onclick = () => (out.textContent = "");
  code.onkeydown = (e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); run(); } if (e.key === "Tab") { e.preventDefault(); const s = code.selectionStart; code.setRangeText("  ", s, code.selectionEnd, "end"); } };
  const obs = new MutationObserver(() => { if (!m.root.isConnected) { removeEventListener("message", onMsg); frame?.remove(); obs.disconnect(); } }); obs.observe(document.body, { childList: true, subtree: true });
}

function regexTester() {
  const m = modal({ title: "Regular expression tester", wide: true, body: `<div style="display:grid;grid-template-columns:1fr 90px;gap:8px"><input class="field" id="rx-p" placeholder="Pattern, e.g. \\b\\w+@\\w+\\.\\w+" spellcheck="false" style="font-family:ui-monospace,Menlo,monospace"><input class="field" id="rx-f" value="g" placeholder="flags" style="font-family:ui-monospace,Menlo,monospace"></div>
    <textarea class="field" id="rx-t" spellcheck="false" style="width:100%;min-height:140px;margin-top:8px;font:13px/1.5 ui-monospace,Menlo,monospace">Write to kitsu@example.com or fox@lantern.org by 2026-12-01.</textarea>
    <input class="field" id="rx-r" placeholder="Replace with (optional, $1 for groups)" style="margin-top:8px;font-family:ui-monospace,Menlo,monospace">
    <p class="status" id="rx-s"></p><div id="rx-o" style="padding:10px;border-radius:8px;background:rgba(127,127,160,.12);font:13px/1.6 ui-monospace,Menlo,monospace;white-space:pre-wrap;max-height:220px;overflow:auto"></div><div id="rx-g" style="margin-top:8px;font:12.5px ui-monospace,Menlo,monospace;max-height:180px;overflow:auto"></div>` });
  const draw = () => {
    const p = $("#rx-p", m.root).value, f = $("#rx-f", m.root).value, t = $("#rx-t", m.root).value, rep = $("#rx-r", m.root).value, s = $("#rx-s", m.root);
    if (!p) { s.textContent = ""; $("#rx-o", m.root).textContent = t; $("#rx-g", m.root).innerHTML = ""; return; }
    let re; try { re = new RegExp(p, f.includes("g") ? f : f + "g"); } catch (e) { s.textContent = e.message; s.className = "status err"; return; }
    s.className = "status"; const ms = [...t.matchAll(re)].slice(0, 500);
    s.textContent = `${ms.length} match${ms.length === 1 ? "" : "es"}`;
    if (rep) { $("#rx-o", m.root).textContent = t.replace(re, rep); }
    else { let h = "", last = 0; for (const x of ms) { if (!x[0].length) continue; h += esc(t.slice(last, x.index)) + `<mark>${esc(x[0])}</mark>`; last = x.index + x[0].length; } $("#rx-o", m.root).innerHTML = h + esc(t.slice(last)); }
    $("#rx-g", m.root).innerHTML = ms.slice(0, 50).map((x, i) => `<div>#${i + 1} @${x.index}: <b>${esc(x[0])}</b>${x.length > 1 ? " · " + x.slice(1).map((g, k) => `$${k + 1}=${esc(g ?? "∅")}`).join(" ") : ""}${x.groups ? " · " + Object.entries(x.groups).map(([k, v]) => `${esc(k)}=${esc(v ?? "∅")}`).join(" ") : ""}</div>`).join("");
  };
  ["#rx-p", "#rx-f", "#rx-t", "#rx-r"].forEach((id) => ($(id, m.root).oninput = draw)); draw();
}

// Line diff using the longest common subsequence.
function diffLines(a, b) {
  const A = a.split("\n"), Bl = b.split("\n"); if (A.length * Bl.length > 4e6) return null;
  const n = A.length, mm = Bl.length, L = Array.from({ length: n + 1 }, () => new Uint32Array(mm + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = mm - 1; j >= 0; j--) L[i][j] = A[i] === Bl[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < n && j < mm) { if (A[i] === Bl[j]) { out.push([" ", A[i]]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) out.push(["-", A[i++]]); else out.push(["+", Bl[j++]]); }
  while (i < n) out.push(["-", A[i++]]); while (j < mm) out.push(["+", Bl[j++]]);
  return out;
}
function diffTool(left = "", right = "") {
  const m = modal({ title: "Compare two texts", wide: true, body: `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><textarea class="field" id="df-a" placeholder="Original" spellcheck="false" style="min-height:160px;font:12.5px/1.5 ui-monospace,Menlo,monospace">${esc(left)}</textarea><textarea class="field" id="df-b" placeholder="Changed" spellcheck="false" style="min-height:160px;font:12.5px/1.5 ui-monospace,Menlo,monospace">${esc(right)}</textarea></div>
    <p class="status" id="df-s"></p><pre id="df-o" style="max-height:320px;overflow:auto;padding:10px;border-radius:8px;background:rgba(127,127,160,.1);font:12.5px/1.5 ui-monospace,Menlo,monospace"></pre>` });
  const draw = () => {
    const d = diffLines($("#df-a", m.root).value, $("#df-b", m.root).value);
    if (!d) { $("#df-s", m.root).textContent = "Those texts are too long to compare here."; return; }
    const add = d.filter((x) => x[0] === "+").length, del = d.filter((x) => x[0] === "-").length;
    $("#df-s", m.root).textContent = add || del ? `${add} line${add === 1 ? "" : "s"} added, ${del} removed` : "The texts are the same.";
    $("#df-o", m.root).innerHTML = d.map(([k, l]) => `<div style="background:${k === "+" ? "rgba(63,166,106,.2)" : k === "-" ? "rgba(229,83,75,.2)" : "none"}">${k} ${esc(l)}</div>`).join("");
  };
  $("#df-a", m.root).oninput = $("#df-b", m.root).oninput = draw; draw();
}

function markdownPreview(md) {
  const m = modal({ title: "Markdown preview", wide: true, body: `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><textarea class="field" id="mp-i" spellcheck="false" style="min-height:300px;font:12.5px/1.5 ui-monospace,Menlo,monospace"># Hello\n\nWrite **Markdown** here and see it on the right.\n\n- lists\n- [links](https://example.com)\n\n\`\`\`js\nconsole.log("code")\n\`\`\`</textarea><div id="mp-o" style="min-height:300px;max-height:60vh;overflow:auto;padding:10px;border:1px solid rgba(127,127,160,.3);border-radius:8px"></div></div>
    <div style="margin-top:8px;display:flex;gap:8px"><button class="btn" type="button" id="mp-copy">Copy HTML</button><button class="btn" type="button" id="mp-dl">Download .md</button></div>` });
  const draw = () => { $("#mp-o", m.root).innerHTML = md ? md($("#mp-i", m.root).value) : esc($("#mp-i", m.root).value); enhance($("#mp-o", m.root)); };
  $("#mp-i", m.root).oninput = draw; draw();
  $("#mp-copy", m.root).onclick = () => navigator.clipboard?.writeText($("#mp-o", m.root).innerHTML).then(() => toast("HTML copied."));
  $("#mp-dl", m.root).onclick = () => download("notes.md", $("#mp-i", m.root).value, "text/markdown");
}

export function inferSchema(value) {
  const jtype = (v) => (v === null ? "null" : Array.isArray(v) ? "array" : typeof v === "number" ? (Number.isInteger(v) ? "integer" : "number") : typeof v);
  const merge = (vals) => {
    const vs = vals.filter((x) => x !== undefined); if (!vs.length) return {};
    const ts = new Set(vs.map(jtype));
    if (ts.size === 1) {
      const t = [...ts][0];
      if (t === "object") { const keys = [...new Set(vs.flatMap((o) => Object.keys(o)))], req = keys.filter((k) => vs.every((o) => k in o)); return { type: "object", properties: Object.fromEntries(keys.map((k) => [k, merge(vs.filter((o) => k in o).map((o) => o[k]))])), ...(req.length ? { required: req } : {}) }; }
      if (t === "array") { const items = vs.flatMap((a) => a); return { type: "array", ...(items.length ? { items: merge(items) } : {}) }; }
      const s = { type: t };
      if (t === "string" && vs.every((x) => /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}([\d:.]+)?(Z|[+-]\d{2}:?\d{2})?)?$/.test(x))) s.format = vs.some((x) => x.includes("T")) ? "date-time" : "date";
      const d = [...new Set(vs)];
      if (vs.length > 1 && d.length > 1 && d.length <= 6) s.enum = d;
      return s;
    }
    const nn = vs.filter((x) => x !== null); if (!nn.length) return { type: "null" };
    if (new Set(nn.map(jtype)).size === 1) { const s = merge(nn); s.type = [].concat(s.type, "null"); return s; }
    return {};
  };
  return merge([value]);
}
function schemaTool() {
  const m = modal({ title: "JSON → JSON Schema", wide: true, body: `<p class="muted" style="margin-top:0">Paste JSON; a best-effort schema comes back with types, enums where a small set of values repeats, and required keys.</p>
    <textarea class="field" id="js-i" spellcheck="false" style="width:100%;min-height:160px;font:12.5px/1.5 ui-monospace,Menlo,monospace">${esc('{"name":"Kitsune","role":"fox","lanterns":3,"lit":["red","blue"],"home":{"den":null,"path":"/den"}}')}</textarea>
    <div style="display:flex;gap:8px;margin:8px 0"><button class="btn btn-accent" type="button" id="js-c">Copy schema</button><button class="btn" type="button" id="js-d">Download .json</button></div>
    <p class="status" id="js-s"></p><pre id="js-o" style="max-height:300px;overflow:auto;padding:10px;border-radius:8px;background:rgba(127,127,160,.12);font:12.5px/1.5 ui-monospace,Menlo,monospace"></pre>` });
  let schema = "";
  const draw = () => {
    const raw = $("#js-i", m.root).value.trim(); schema = "";
    if (!raw) { $("#js-s", m.root).textContent = ""; $("#js-o", m.root).textContent = ""; return; }
    try { schema = JSON.stringify(inferSchema(JSON.parse(raw)), null, 2); $("#js-s", m.root).className = "status"; $("#js-s", m.root).textContent = "Schema inferred."; } catch (e) { $("#js-s", m.root).className = "status err"; $("#js-s", m.root).textContent = e.message; }
    $("#js-o", m.root).textContent = schema;
  };
  $("#js-i", m.root).oninput = draw; draw();
  $("#js-c", m.root).onclick = () => schema && navigator.clipboard?.writeText(schema).then(() => toast("Schema copied."));
  $("#js-d", m.root).onclick = () => schema && download("schema.json", schema, "application/json");
}

export function timeConvert(v, now = Date.now()) {
  const s = String(v ?? "").trim(); if (!s) return { err: "Give it a Unix timestamp or a date." };
  let ms;
  if (/^\d{9,}$/.test(s)) ms = s.length <= 11 ? +s * 1000 : s.length <= 14 ? +s : +s / 1000;
  else { ms = Date.parse(s); if (Number.isNaN(ms)) return { err: "Couldn't read that as a timestamp or a date." }; }
  if (Math.abs(ms) > 8.64e15) return { err: "That's out of range for a date." };
  const d = new Date(ms), a = Math.abs(ms - now) / 1000, [div, unit] = a < 60 ? [0, ""] : a < 3600 ? [60, "min"] : a < 86400 ? [3600, "hour"] : a < 2592000 ? [86400, "day"] : a < 31536000 ? [2592000, "month"] : [31536000, "year"], n = div ? Math.floor(a / div) : 0;
  return { unix: Math.floor(ms / 1000), ms: Math.round(ms), iso: d.toISOString(), local: d.toLocaleString(undefined, { dateStyle: "full", timeStyle: "medium" }), rel: !div ? "just now" : ms < now ? `${n} ${unit}${n === 1 ? "" : "s"} ago` : `in ${n} ${unit}${n === 1 ? "" : "s"}` };
}
function timeTool() {
  const m = modal({ title: "Timestamp toolkit", body: `<div style="display:flex;gap:8px"><input class="field" id="tm-i" value="${Math.floor(Date.now() / 1000)}" spellcheck="false" placeholder="Unix seconds / milliseconds, or any date string" style="flex:1;font-family:ui-monospace,Menlo,monospace"><button class="btn" type="button" id="tm-now">Now</button></div>
    <p class="status" id="tm-s" style="margin:8px 0 0"></p><div id="tm-o" style="margin-top:6px;font-size:13.5px"></div>
    <div style="margin-top:10px;display:flex;gap:8px"><button class="btn btn-sm" type="button" id="tm-cu">Copy Unix</button><button class="btn btn-sm" type="button" id="tm-ci">Copy ISO</button></div>` });
  let last = {};
  const draw = () => { const r = timeConvert($("#tm-i", m.root).value); last = r.err ? {} : r; $("#tm-s", m.root).textContent = r.err || r.rel; $("#tm-s", m.root).className = "status" + (r.err ? " err" : ""); $("#tm-o", m.root).innerHTML = r.err ? "" : [["Unix (seconds)", String(r.unix)], ["Milliseconds", String(r.ms)], ["ISO 8601 (UTC)", r.iso], ["Your timezone", r.local]].map(([k, v]) => `<div style="display:grid;grid-template-columns:130px 1fr;gap:8px;padding:5px 0;border-bottom:1px solid rgba(127,127,160,.15)"><span class="muted">${k}</span><span style="font-family:ui-monospace,Menlo,monospace;word-break:break-all">${esc(v)}</span></div>`).join(""); };
  $("#tm-i", m.root).oninput = draw; draw();
  $("#tm-now", m.root).onclick = () => { $("#tm-i", m.root).value = Math.floor(Date.now() / 1000); draw(); };
  $("#tm-cu", m.root).onclick = () => last.unix !== undefined && navigator.clipboard?.writeText(String(last.unix)).then(() => toast("Unix timestamp copied."));
  $("#tm-ci", m.root).onclick = () => last.iso && navigator.clipboard?.writeText(last.iso).then(() => toast("ISO date copied."));
}

function golfScorer(root) {
  const bs = blocks(root).slice(0, 40); if (!bs.length) return toast("There's no code on this page to score against.");
  const m = modal({ title: "Regex golf scorer", wide: true, body: `<p class="muted" style="margin-top:0">Times a pattern against every code block on the page. JavaScript's engine keeps its step count to itself, so this is a timing comparison against a plain linear scan — a block many times slower is where backtracking hurts. (A truly pathological pattern can still freeze the tab; keep test text short.)</p>
    <div style="display:grid;grid-template-columns:1fr 90px;gap:8px"><input class="field" id="rg-p" value="\\b(\\w+)\\s+\\1\\b" spellcheck="false" placeholder="Pattern" style="font-family:ui-monospace,Menlo,monospace"><input class="field" id="rg-f" value="i" placeholder="flags" style="font-family:ui-monospace,Menlo,monospace"></div>
    <div style="display:flex;gap:8px;margin:8px 0;align-items:center"><button class="btn btn-accent" type="button" id="rg-run">Score it</button><span class="muted" id="rg-s" style="font-size:13px"></span></div><div id="rg-o" style="max-height:320px;overflow:auto;font:12.5px/1.7 ui-monospace,Menlo,monospace"></div>` });
  $("#rg-run", m.root).onclick = () => {
    const p = $("#rg-p", m.root).value, f = $("#rg-f", m.root).value.replace(/[gy]/g, "");
    let re; try { re = new RegExp(p, f); } catch (e) { $("#rg-s", m.root).textContent = e.message; return; }
    const time = (r, t) => { const t0 = performance.now(); let n = 0, el = 0; while (el < 30 && n < 3000) { r.test(t); n++; el = performance.now() - t0; } return el / Math.max(n, 1); };
    const fmt = (x) => (x < 1 ? (x * 1000).toFixed(x < 0.1 ? 2 : 0) + " µs" : x.toFixed(2) + " ms");
    try {
      const rows = bs.map((b, i) => { const t = b.text.slice(0, 5000), ms = time(re, t), base = time(/xqzw7-never-match/, t); return { i, len: t.length, hit: re.test(t), ms, ratio: ms / Math.max(base, 1e-4) }; }).sort((x, y) => y.ms - x.ms);
      $("#rg-o", m.root).innerHTML = rows.map((r) => `<div style="padding:2px 0;${r.ratio >= 20 ? "color:#e5534b" : ""}"><b style="display:inline-block;min-width:38px">#${r.i + 1}</b> <span style="display:inline-block;min-width:88px">${r.len.toLocaleString()} chars</span> <span style="display:inline-block;min-width:92px">${r.hit ? "match ✓" : "no match"}</span> <span style="display:inline-block;min-width:96px">${fmt(r.ms)}/run</span> <span class="muted">${r.ratio < 1 ? "<1" : r.ratio.toFixed(1)}× a plain scan${r.ratio >= 20 ? " — heavy backtracking" : ""}</span></div>`).join("");
      $("#rg-s", m.root).textContent = `Scored ${rows.length} blocks · slowest #${rows[0].i + 1} at ${fmt(rows[0].ms)} per run.`;
    } catch (e) { $("#rg-s", m.root).textContent = "Scoring failed: " + e.message; }
  };
}

function tableAligner() {
  const m = modal({ title: "Text table aligner", wide: true, body: `<p class="muted" style="margin-top:0">Messy delimited text goes in; a padded, monospace-aligned table comes out. The delimiter is guessed; override it below.</p>
    <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><select class="field" id="tb-d" style="width:auto"><option value="auto">auto</option><option value="s">2+ spaces</option><option value="t">tabs</option><option value=",">commas</option><option value="|">pipes</option><option value=";">semicolons</option></select><span class="muted" id="tb-n" style="font-size:12.5px"></span></div>
    <textarea class="field" id="tb-i" spellcheck="false" style="width:100%;min-height:150px;font:12.5px/1.5 ui-monospace,Menlo,monospace">name  role  lanterns\nKitsune  fox  3\nTanuki  shapeshifter  1\nTea  ceremony  47</textarea>
    <div style="display:flex;gap:8px;margin:8px 0"><button class="btn btn-accent" type="button" id="tb-c">Copy aligned</button><button class="btn" type="button" id="tb-m">Copy as Markdown table</button></div>
    <pre id="tb-o" style="max-height:280px;overflow:auto;padding:10px;border-radius:8px;background:rgba(127,127,160,.12);font:12.5px/1.7 ui-monospace,Menlo,monospace;white-space:pre"></pre>` });
  let aligned = "", md = "";
  const draw = () => {
    const d0 = $("#tb-d", m.root).value, lines = $("#tb-i", m.root).value.split("\n").filter((l) => l.trim());
    const pick = () => { let best = "s", n = 0; for (const [re, k] of [[/\t/g, "t"], [/\|/g, "|"], [/;/g, ";"], [/,/g, ","], [/ {2,}/g, "s"]]) { const cs = lines.map((l) => (l.match(re) || []).length).sort((a, b) => b - a), med = cs[Math.floor(cs.length / 2)] || 0; if (med > n) { best = k; n = med; } } return best; };
    const d = d0 === "auto" ? pick() : d0, cut = { t: /\t+/, s: / {2,}/, ",": /\s*,\s*/, "|": /\s*\|\s*/, ";": /\s*;\s*/ }[d], rows = lines.map((l) => l.split(cut).map((c) => c.trim())), w = Array.from({ length: Math.max(0, ...rows.map((r) => r.length)) }, (_, i) => Math.max(1, ...rows.map((r) => (r[i] || "").length)));
    aligned = rows.map((r) => r.map((c, i) => (r[i] || "").padEnd(w[i])).join({ t: "\t", s: "  ", ",": ", ", "|": " | ", ";": "; " }[d]).trimEnd()).join("\n");
    md = rows.length ? [rows[0].map((c, i) => (rows[0][i] || "").trim()).join(" | "), rows[0].map((c, i) => "-".repeat(Math.max(3, (rows[0][i] || "").trim().length))).join(" | "), ...rows.slice(1).map((r) => r.map((c, i) => (r[i] || "").trim()).join(" | "))].map((r) => `| ${r} |`).join("\n") : "";
    $("#tb-n", m.root).textContent = rows.length ? `${rows.length} rows · ${w.length} columns · delimiter: ${d === "t" ? "tabs" : d === "s" ? "2+ spaces" : { ",": "comma", "|": "pipe", ";": "semicolon" }[d]}` : "";
    $("#tb-o", m.root).textContent = aligned;
  };
  $("#tb-i", m.root).oninput = $("#tb-d", m.root).onchange = draw; draw();
  $("#tb-c", m.root).onclick = () => aligned && navigator.clipboard?.writeText(aligned).then(() => toast("Aligned table copied."));
  $("#tb-m", m.root).onclick = () => md && navigator.clipboard?.writeText(md).then(() => toast("Markdown table copied."));
}

function codeList(root, title) {
  const bs = blocks(root); if (!bs.length) return toast("There's no code on this page.");
  const m = modal({ title: `Code on this page (${bs.length})`, wide: true, body: `<div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap"><button class="btn btn-sm" type="button" data-all="copy">Copy all</button><button class="btn btn-sm" type="button" data-all="dl">Download all as one file</button></div>${bs.map((b, i) => `<div style="margin-bottom:14px"><div style="display:flex;gap:6px;align-items:center;margin-bottom:4px"><b style="font-size:13px">#${i + 1}</b><span class="muted" style="font-size:12px">${esc(b.lang || "text")} · ${b.text.split("\n").length} lines</span><span style="flex:1"></span><button class="btn btn-sm" type="button" data-c="${i}">Copy</button><button class="btn btn-sm" type="button" data-d="${i}">Download</button>${/^(js|json)$/.test(b.lang) ? `<button class="btn btn-sm" type="button" data-r="${i}">Run</button>` : ""}</div><pre class="kbc-hl" style="max-height:200px;overflow:auto;padding:10px;border-radius:8px;background:rgba(127,127,160,.12);font:12px/1.5 ui-monospace,Menlo,monospace;margin:0">${highlight(b.text.slice(0, 20000), b.lang)}</pre></div>`).join("")}<style>${STYLE}</style>` });
  const slug = (title || "page").replace(/[^\w-]+/g, "-").slice(0, 40);
  m.root.onclick = (e) => {
    const t = e.target.closest("button"); if (!t) return; const d = t.dataset;
    if (d.c) navigator.clipboard?.writeText(bs[+d.c].text).then(() => toast("Copied."));
    if (d.d) download(`${slug}-${+d.d + 1}.${EXT[bs[+d.d].lang] || "txt"}`, bs[+d.d].text);
    if (d.r) { m.close(); playground(bs[+d.r].text); }
    if (d.all === "copy") navigator.clipboard?.writeText(bs.map((b) => b.text).join("\n\n")).then(() => toast("Copied every block."));
    if (d.all === "dl") download(`${slug}-code.txt`, bs.map((b, i) => `// ---- #${i + 1} (${b.lang || "text"}) ----\n${b.text}`).join("\n\n"));
  };
}

export function items({ T, root, markdown }) {
  return [
    { label: "Code on this page (copy, download, run)…", icon: "list", run: () => codeList(root(), T().title) },
    { label: coloursOn() ? "Code colours: on (turn off)" : "Code colours: off (turn on)", icon: "sliders", run: () => { localStorage.setItem("kitsune.codeColours", coloursOn() ? "0" : "1"); toast(coloursOn() ? "Code colours on. Reload to see them." : "Code colours off. Reload to see plain code."); } },
    { label: "JavaScript playground (sandboxed)…", icon: "play", run: () => playground() },
    { label: "Regular expression tester…", icon: "search", run: regexTester },
    { label: "Compare two texts (diff)…", icon: "pages", run: () => diffTool() },
    { label: "Markdown preview…", icon: "edit", run: () => markdownPreview(markdown) },
    { label: "Copy as curl command", icon: "link", run: () => { const u = T().url; if (!u) return; navigator.clipboard?.writeText(`curl -L '${u.replace(/'/g, "'\\''")}'`).then(() => toast("curl command copied.")); } },
    { label: "Copy as fetch() call", icon: "link", run: () => { const u = T().url; if (!u) return; navigator.clipboard?.writeText(`const res = await fetch(${JSON.stringify(u)});\nconst html = await res.text();`).then(() => toast("fetch() call copied.")); } },
    { label: "Infer a JSON Schema from JSON…", icon: "type", run: schemaTool },
    { label: "Timestamp toolkit (Unix ⇄ ISO)…", icon: "clock", run: timeTool },
    { label: "Regex golf scorer (time it on this page's code)…", icon: "spark", run: () => golfScorer(root()) },
    { label: "Align messy text into a table…", icon: "grid", run: tableAligner },
  ];
}
export const highlightCode = highlight;

// --- Merged from webcode2.js ---
// Kitsune Browser, v113: tools for looking under a page's hood. What a site is built with, how its link previews
// will look when shared (Open Graph, Twitter cards, structured data), which of its links are broken, its source with
// colours and line numbers, a page-weight report, and a JWT / URL / Base64 decoder.

const doc = (t) => (t.data?.html ? new DOMParser().parseFromString(t.data.html, "text/html") : null);
const abs = (u, base) => { try { return new URL(u, base).href; } catch { return ""; } };

// ---------- what a site is built with ----------
const TECH = [
  ["WordPress", (h, d) => /wp-content|wp-includes/.test(h) || /WordPress/i.test(gen(d))], ["Drupal", (h, d) => /Drupal/i.test(gen(d)) || /drupal-settings-json|\/sites\/default\/files/.test(h)], ["Joomla", (h, d) => /Joomla/i.test(gen(d))],
  ["Ghost", (h, d) => /Ghost/i.test(gen(d))], ["Hugo", (h, d) => /Hugo/i.test(gen(d))], ["Jekyll", (h, d) => /Jekyll/i.test(gen(d))], ["Gatsby", (h) => /___gatsby/.test(h)], ["Docusaurus", (h, d) => /Docusaurus/i.test(gen(d)) || /docusaurus/.test(h)],
  ["MediaWiki", (h, d) => /MediaWiki/i.test(gen(d))], ["Discourse", (h, d) => /Discourse/i.test(gen(d))], ["Shopify", (h) => /cdn\.shopify\.com|Shopify\.theme/.test(h)], ["Squarespace", (h) => /squarespace\.com|static1\.squarespace/.test(h)],
  ["Wix", (h) => /wix\.com|wixstatic\.com/.test(h)], ["Webflow", (h) => /webflow\.(com|io)|data-wf-page/.test(h)], ["Substack", (h) => /substackcdn\.com/.test(h)], ["Medium", (h) => /medium\.com\/_\/|miro\.medium\.com/.test(h)],
  ["Next.js", (h) => /__NEXT_DATA__|\/_next\/static/.test(h)], ["Nuxt", (h) => /__NUXT__|\/_nuxt\//.test(h)], ["React", (h) => /react(-dom)?(\.production)?(\.min)?\.js|data-reactroot|__REACT/.test(h)], ["Vue", (h) => /vue(\.runtime)?(\.global)?(\.prod)?(\.min)?\.js|data-v-[0-9a-f]{6,}/.test(h)],
  ["Angular", (h) => /ng-version=|angular(\.min)?\.js/.test(h)], ["Svelte / SvelteKit", (h) => /svelte-[a-z0-9]{5,}|__sveltekit/.test(h)], ["Astro", (h) => /astro-island|data-astro-cid/.test(h)], ["Remix", (h) => /__remixContext/.test(h)],
  ["jQuery", (h) => /jquery(-\d[\d.]*)?(\.min)?\.js/i.test(h)], ["Bootstrap", (h) => /bootstrap(\.bundle)?(\.min)?\.(css|js)/.test(h)], ["Tailwind CSS", (h) => /tailwind|class="[^"]*\b(?:px|py|mt|mb)-\d+\b[^"]*\b(?:text|bg)-[a-z]+-\d{3}\b/.test(h)], ["Font Awesome", (h) => /font-?awesome/i.test(h)],
  ["Google Fonts", (h) => /fonts\.googleapis\.com/.test(h)], ["Google Analytics / Tag Manager", (h) => /googletagmanager\.com|google-analytics\.com|gtag\(/.test(h)], ["Plausible", (h) => /plausible\.io\/js/.test(h)], ["Matomo", (h) => /matomo|piwik/i.test(h)],
  ["Meta Pixel", (h) => /connect\.facebook\.net\/[^"']*fbevents/.test(h)], ["Hotjar", (h) => /hotjar\.com/.test(h)], ["Cloudflare", (h) => /cdnjs\.cloudflare\.com|cloudflareinsights|__cf_/.test(h)], ["reCAPTCHA / hCaptcha", (h) => /recaptcha|hcaptcha/.test(h)],
  ["Stripe", (h) => /js\.stripe\.com/.test(h)], ["Intercom", (h) => /intercom(cdn)?\.(io|com)/.test(h)], ["Disqus", (h) => /disqus\.com/.test(h)], ["Service worker / PWA", (h) => /serviceWorker\.register|rel=["']manifest/.test(h)],
];
const gen = (d) => d?.querySelector('meta[name="generator"]')?.getAttribute("content") || "";
function techStack(t) {
  const h = t.data?.html || "", d = doc(t); if (!h) return toast("Open a page first.");
  const found = TECH.filter(([, f]) => { try { return f(h, d); } catch { return false; } }).map(([n]) => n);
  const g = gen(d), scripts = d.querySelectorAll("script[src]").length, styles = d.querySelectorAll('link[rel~="stylesheet"]').length;
  modal({ title: "What this site is built with", body: `${found.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px">${found.map((n) => `<span class="pill">${esc(n)}</span>`).join("")}</div>` : `<p class="muted">Nothing recognisable. It may be hand-written, or built with tools that leave no trace.</p>`}
    <p class="muted" style="font-size:13px;margin-top:12px">${g ? `Generator tag: <b>${esc(g)}</b> · ` : ""}${scripts} external scripts · ${styles} stylesheets · ${(h.length / 1024).toFixed(0)} KB of HTML</p><p class="hint">Detected from the page's HTML only, so it's a good guess, not a certainty.</p>` });
}

// ---------- link previews and structured data ----------
function metaInspector(t) {
  const d = doc(t); if (!d) return toast("Open a page first.");
  const m = (k) => d.querySelector(`meta[property="${k}"], meta[name="${k}"]`)?.getAttribute("content") || "";
  const title = m("og:title") || m("twitter:title") || d.title || "", desc = m("og:description") || m("twitter:description") || m("description"), img = abs(m("og:image") || m("twitter:image"), t.url), site = m("og:site_name") || new URL(t.url).hostname;
  const all = [...d.querySelectorAll("meta[property], meta[name]")].map((x) => [x.getAttribute("property") || x.getAttribute("name"), x.getAttribute("content") || ""]).filter(([k]) => /^(og:|twitter:|article:|description|keywords|author|robots|theme-color|viewport|generator|application-name)/i.test(k));
  const ld = [...d.querySelectorAll('script[type="application/ld+json"]')].map((s) => { try { return JSON.stringify(JSON.parse(s.textContent), null, 2); } catch { return s.textContent.trim(); } });
  const problems = [!m("og:title") && "No og:title (shares fall back to the page title).", !m("og:image") && "No og:image, so shared links have no picture.", !desc && "No description.", desc.length > 200 && "The description is long; most sites cut it near 160 characters.", !d.querySelector('link[rel="canonical"]') && "No canonical address."].filter(Boolean);
  modal({ title: "Link preview and metadata", wide: true, body: `<p class="eyebrow" style="margin:0 0 6px">How a shared link will look</p>
    <div style="border:1px solid rgba(127,127,160,.35);border-radius:12px;overflow:hidden;max-width:520px">${img ? `<img src="${esc(img)}" alt="" style="width:100%;max-height:270px;object-fit:cover;display:block" referrerpolicy="no-referrer">` : `<div style="height:80px;display:grid;place-items:center;background:rgba(127,127,160,.15)" class="muted">no picture</div>`}<div style="padding:10px 12px"><small class="muted">${esc(site)}</small><div style="font-weight:700">${esc(title)}</div><div class="muted" style="font-size:13px">${esc(desc.slice(0, 200))}</div></div></div>
    ${problems.length ? `<p class="eyebrow" style="margin:16px 0 4px">Worth fixing</p><ul style="margin:0">${problems.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : `<p class="muted" style="margin-top:12px">✓ The basics are all there.</p>`}
    <p class="eyebrow" style="margin:16px 0 4px">Meta tags (${all.length})</p><table style="font-size:13px;border-collapse:collapse;width:100%">${all.map(([k, v]) => `<tr><td style="padding:3px 8px;border-bottom:1px solid rgba(127,127,160,.2);white-space:nowrap;vertical-align:top"><code>${esc(k)}</code></td><td style="padding:3px 8px;border-bottom:1px solid rgba(127,127,160,.2);word-break:break-word">${esc(v)}</td></tr>`).join("")}</table>
    ${ld.length ? `<p class="eyebrow" style="margin:16px 0 4px">Structured data (${ld.length} JSON-LD block${ld.length > 1 ? "s" : ""})</p>${ld.map((j) => `<pre style="max-height:220px;overflow:auto;padding:10px;border-radius:8px;background:rgba(127,127,160,.12);font:12px/1.5 ui-monospace,Menlo,monospace">${esc(j.slice(0, 20000))}</pre>`).join("")}` : ""}` });
}

// ---------- broken links ----------
async function linkChecker(t, root) {
  const base = t.url; if (!base) return;
  const links = [...new Set([...(root?.querySelectorAll("a[href]") || [])].map((a) => abs(a.getAttribute("href"), base)).filter((u) => /^https?:/.test(u)).map((u) => u.replace(/#.*$/, "")))].slice(0, 80);
  if (!links.length) return toast("This page has no links to check.");
  const m = modal({ title: `Checking ${links.length} links`, wide: true, body: `<p class="status" id="lc-s">Checking…</p><div style="display:flex;gap:6px;margin-bottom:8px"><button class="btn btn-sm" type="button" data-f="all">All</button><button class="btn btn-sm" type="button" data-f="bad">Problems only</button></div><div id="lc-l" style="max-height:55vh;overflow:auto;font-size:13px"></div>` });
  const res = new Map(); let i = 0, filter = "all";
  const draw = () => { const done = res.size, bad = [...res.values()].filter((r) => !r.ok).length; $("#lc-s", m.root).textContent = `${done} of ${links.length} checked · ${bad} problem${bad === 1 ? "" : "s"}${done < links.length ? "…" : ""}`; $("#lc-l", m.root).innerHTML = links.filter((u) => res.has(u) && (filter === "all" || !res.get(u).ok)).map((u) => { const r = res.get(u); return `<div style="display:flex;gap:8px;padding:4px 0;border-bottom:1px solid rgba(127,127,160,.15)"><b style="min-width:46px;color:${r.ok ? "#3fa66a" : "#e5534b"}">${esc(String(r.code))}</b><a href="${esc(u)}" target="_blank" rel="noopener" style="word-break:break-all">${esc(u)}</a>${r.moved ? `<span class="muted">→ ${esc(r.moved)}</span>` : ""}</div>`; }).join(""); };
  m.root.onclick = (e) => { const f = e.target.closest("[data-f]")?.dataset.f; if (f) { filter = f; draw(); } };
  const work = async () => { while (i < links.length && m.root.isConnected) { const u = links[i++]; try { const r = await (await fetch("/api/browse?url=" + encodeURIComponent(u))).json(); const code = r.status || (r.error ? "error" : 200); res.set(u, { code, ok: typeof code === "number" && code < 400, moved: r.url && r.url.replace(/\/$/, "") !== u.replace(/\/$/, "") ? r.url : "" }); } catch { res.set(u, { code: "error", ok: false }); } draw(); } };
  await Promise.all([work(), work(), work(), work()]);
}

// ---------- source with colours ----------
async function sourceView(t) {
  const h = t.data?.html || t.data?.text; if (!h) return toast("Open a page first.");
  const { highlightCode } = await import("./webcode.js").then((m) => ({ highlightCode: m.highlightCode })).catch(() => ({}));
  const lines = h.slice(0, 600000).split("\n");
  const m = modal({ title: "Page source", wide: true, body: `<div style="display:flex;gap:8px;margin-bottom:8px"><input class="field" id="sv-q" type="search" placeholder="Find in source" style="flex:1"><button class="btn btn-sm" type="button" id="sv-copy">Copy</button><button class="btn btn-sm" type="button" id="sv-wrap">Wrap</button></div><p class="status" id="sv-s" style="margin:0 0 6px"></p>
    <pre id="sv-o" class="kbc-hl" style="max-height:62vh;overflow:auto;margin:0;padding:10px;border-radius:8px;background:rgba(127,127,160,.1);font:12px/1.5 ui-monospace,Menlo,monospace"></pre>` });
  const o = $("#sv-o", m.root);
  o.innerHTML = lines.map((l, i) => `<div data-l="${i}"><span style="display:inline-block;width:4em;opacity:.4;text-align:right;margin-right:1em;user-select:none">${i + 1}</span>${highlightCode ? highlightCode(l, "html") : esc(l)}</div>`).join("");
  o.insertAdjacentHTML("beforebegin", `<style>pre.kbc-hl i.c{color:#6a737d}pre.kbc-hl i.s{color:#22863a;font-style:normal}pre.kbc-hl b.k{color:#d73a49}pre.kbc-hl b.a{color:#6f42c1;font-weight:400}#sv-o.wrap div{white-space:pre-wrap;word-break:break-all}#sv-o mark{background:#ffe066;color:#000}</style>`);
  $("#sv-copy", m.root).onclick = () => navigator.clipboard?.writeText(h).then(() => toast("Source copied."));
  $("#sv-wrap", m.root).onclick = () => o.classList.toggle("wrap");
  let tm; $("#sv-q", m.root).oninput = (e) => { clearTimeout(tm); tm = setTimeout(() => { const q = e.target.value.toLowerCase(); $$all(o, "div.hit").forEach((d) => d.classList.remove("hit")); if (q.length < 2) { $("#sv-s", m.root).textContent = ""; return; } const hits = lines.map((l, i) => (l.toLowerCase().includes(q) ? i : -1)).filter((i) => i >= 0); $("#sv-s", m.root).textContent = `${hits.length} line${hits.length === 1 ? "" : "s"} match`; hits.slice(0, 500).forEach((i) => { const d = o.children[i]; if (d) d.style.background = "rgba(255,224,102,.25)"; }); o.children[hits[0]]?.scrollIntoView({ block: "center" }); }, 200); };
}
const $$all = (r, s) => [...r.querySelectorAll(s)];

// ---------- page weight ----------
function pageWeight(t) {
  const d = doc(t), h = t.data?.html || ""; if (!d) return toast("Open a page first.");
  const c = (s) => d.querySelectorAll(s).length, inlineJs = [...d.querySelectorAll("script:not([src])")].reduce((a, s) => a + s.textContent.length, 0), inlineCss = [...d.querySelectorAll("style")].reduce((a, s) => a + s.textContent.length, 0);
  const third = new Set([...d.querySelectorAll("script[src], link[href], img[src], iframe[src]")].map((e) => { try { return new URL(e.getAttribute("src") || e.getAttribute("href"), t.url).hostname; } catch { return ""; } }).filter((x) => x && x !== new URL(t.url).hostname));
  const kb = (n) => (n / 1024).toFixed(1) + " KB";
  const rows = [["HTML", kb(h.length)], ["Inline scripts", kb(inlineJs)], ["Inline styles", kb(inlineCss)], ["External scripts", c("script[src]")], ["Stylesheets", c('link[rel~="stylesheet"]')], ["Images", c("img")], ["Iframes", c("iframe")], ["Elements", c("*")], ["Deepest nesting", (() => { let m = 0; const w = (n, dd) => { if (dd > m) m = dd; for (const k of n.children) w(k, dd + 1); }; w(d.documentElement, 0); return m; })()], ["Other sites contacted", third.size]];
  modal({ title: "Page weight", body: `<table style="width:100%;font-size:14px">${rows.map(([k, v]) => `<tr><td style="padding:4px 0">${k}</td><td style="text-align:right"><b>${esc(String(v))}</b></td></tr>`).join("")}</table>${third.size ? `<p class="eyebrow" style="margin:14px 0 4px">Other sites</p><p class="muted" style="font-size:13px;word-break:break-word">${[...third].slice(0, 60).map(esc).join(" · ")}</p>` : ""}<p class="hint">Counted from the page's HTML. Kitsune itself doesn't run the scripts, so it loads lighter than this.</p>` });
}

// ---------- decoders ----------
function decoder() {
  const m = modal({ title: "Decode: JWT, URL, Base64, timestamps", wide: true, body: `<textarea class="field" id="dc-i" spellcheck="false" placeholder="Paste a JWT, an encoded URL, Base64 text or a Unix timestamp" style="width:100%;min-height:110px;font:12.5px/1.5 ui-monospace,Menlo,monospace"></textarea><div id="dc-o" style="margin-top:10px"></div>` });
  const b64 = (s) => { s = s.replace(/-/g, "+").replace(/_/g, "/"); s += "=".repeat((4 - (s.length % 4)) % 4); return new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0))); };
  const pre = (label, text) => `<p class="eyebrow" style="margin:10px 0 4px">${label}</p><pre style="margin:0;padding:10px;border-radius:8px;background:rgba(127,127,160,.12);font:12.5px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap;word-break:break-all">${esc(text)}</pre>`;
  $("#dc-i", m.root).oninput = (e) => {
    const s = e.target.value.trim(), out = [];
    if (/^[\w-]+\.[\w-]+\.[\w-]*$/.test(s)) { try { const [h, p] = s.split("."), hj = JSON.parse(b64(h)), pj = JSON.parse(b64(p)); out.push(pre("JWT header", JSON.stringify(hj, null, 2)), pre("JWT payload", JSON.stringify(pj, null, 2))); for (const k of ["iat", "nbf", "exp"]) if (pj[k]) out.push(`<p class="muted" style="margin:4px 0;font-size:13px">${k}: ${new Date(pj[k] * 1000).toLocaleString()}${k === "exp" ? (pj.exp * 1000 < Date.now() ? " (expired)" : " (still valid)") : ""}</p>`); out.push(`<p class="hint">Decoded on this device. The signature isn't checked.</p>`); } catch {} }
    if (/%[0-9a-f]{2}/i.test(s)) { try { out.push(pre("URL-decoded", decodeURIComponent(s.replace(/\+/g, " ")))); } catch {} }
    if (/^https?:\/\//.test(s)) { try { const u = new URL(s); out.push(pre("URL parts", [`protocol: ${u.protocol}`, `host: ${u.host}`, `path: ${u.pathname}`, ...[...u.searchParams].map(([k, v]) => `?${k} = ${v}`), u.hash ? `hash: ${u.hash}` : ""].filter(Boolean).join("\n"))); } catch {} }
    if (/^[A-Za-z0-9+/_-]{8,}={0,2}$/.test(s) && !/^\d+$/.test(s)) { try { const t = b64(s); if (!/[\x00-\x08\x0e-\x1f]/.test(t)) out.push(pre("Base64-decoded", t)); } catch {} }
    if (/^\d{9,13}$/.test(s)) { const n = +s, d = new Date(s.length > 11 ? n : n * 1000); out.push(pre("Timestamp", `${d.toString()}\n${d.toISOString()}`)); }
    if (s && !/[^\x20-\x7e]/.test(s)) out.push(pre("Base64-encoded", btoa(unescape(encodeURIComponent(s)))), pre("URL-encoded", encodeURIComponent(s)));
    $("#dc-o", m.root).innerHTML = out.join("") || (s ? `<p class="muted">Nothing to decode there.</p>` : "");
  };
}

export function items2({ T, root }) {
  return [
    { label: "What is this site built with?", icon: "info", run: () => techStack(T()) },
    { label: "Link preview and metadata (Open Graph, JSON-LD)", icon: "share", run: () => metaInspector(T()) },
    { label: "Check for broken links", icon: "link", run: () => linkChecker(T(), root()) },
    { label: "Page source with colours and line numbers", icon: "type", run: () => sourceView(T()) },
    { label: "Page weight (size, scripts, other sites)", icon: "chart", run: () => pageWeight(T()) },
    { label: "Decode: JWT, URL, Base64, timestamps…", icon: "key", run: decoder },
  ];
}
