// Ask AI: multi-engine chat with personas, library/file context, reasoning, branching, and Pollinations Imagine.
import { $, $$, esc, icon, toast, uid, modal } from "../util.js";
import { kvGet, kvSet, settings, lib, getMarks, getProgress, progressPct } from "../store.js";
import { setCrumbs } from "../main.js";
import * as AI from "../ai.js";

const MODES = {
  companion: {
    name: "Reading Companion",
    desc: "Balanced books, manga & writing helper",
    prompt: "You are Kitsune's reading companion: an expert on books, manga, comics and writing. Recommend thoughtfully, explain clearly, never invent quotes or facts; say when you're unsure. Use short paragraphs, headings, and lists where helpful.",
  },
  critic: {
    name: "Literary Critic",
    desc: "Deep analysis of themes, prose & structure",
    prompt: "You are an insightful literary critic. Analyze themes, motifs, prose style, symbolism, character arcs, and narrative structure with precision and nuance. Avoid plot spoilers unless asked.",
  },
  manga: {
    name: "Manga & Comics Guide",
    desc: "Series, mangaka, art styles & reading order",
    prompt: "You are a knowledgeable manga, manhwa, and comics specialist. Help with reading orders, mangaka styles, genres, demographics, adaptations, and hidden gems. Keep recommendations specific.",
  },
  writer: {
    name: "Writing Coach",
    desc: "Brainstorming, critique & prose craft",
    prompt: "You are a supportive, sharp writing coach and editor. Help brainstorm plots, sharpen dialogue, critique drafts, and strengthen voice with concrete, actionable suggestions.",
  },
  translator: {
    name: "Translator",
    desc: "Natural translation & cultural nuance",
    prompt: "You are a literary translator. Translate passages naturally while preserving tone and voice, and briefly explain idioms, honorifics, or cultural context when relevant.",
  },
  concise: {
    name: "Concise",
    desc: "Crisp, direct answers with zero filler",
    prompt: "Answer clearly and concisely in 2–4 sentences or crisp bullet points. Skip pleasantries and filler.",
  },
};

const STARTER_GROUPS = [
  {
    label: "Library & Discovery",
    items: [
      ["Recommend from my library", "Based on my Kitsune library, pick 5 books or manga I might love next, with one line each on why.", () => {
        const titles = lib.items.slice(0, 40).map((i) => i.title + (i.author ? ` (${i.author})` : "")).join("; ");
        return titles
          ? `Here are titles in my library: ${titles}. Recommend 5 books or manga I might love next, with one line each on why.`
          : "My library is empty right now. Recommend 5 acclaimed books or manga across different moods to start with, with one line each on why.";
      }],
      ["Manga for a beginner", "6 great entry points across genres", () => "Suggest 6 manga for someone new to manga, across different genres, with one line on each."],
    ],
  },
  {
    label: "Deep Reading",
    items: [
      ["Explain a literary term", "Unreliable narrator with famous examples", () => "Explain the literary term \"unreliable narrator\" with two famous examples and what makes each work."],
      ["Compare two works", "Contrast themes, pacing & atmosphere", () => "Compare the narrative style and atmosphere of Ursula K. Le Guin's Earthsea and Hayao Miyazaki's Nausicaä."],
    ],
  },
  {
    label: "Craft & Planning",
    items: [
      ["Help me write", "5 unusual opening lines across genres", () => "I'm writing a short story. Give me 5 unusual opening lines in different genres."],
      ["Plan a reading challenge", "12-month themed reading roadmap", () => "Make me a fun 12-month reading challenge with one creative theme per month and a sample pick for each."],
    ],
  },
];

const FOLLOWUPS = [
  ["Summarize in 3 bullets", "Summarize your last answer into 3 crisp bullet points."],
  ["Give examples", "Give 2–3 concrete examples to illustrate that."],
  ["Go deeper", "Go deeper on the most interesting point you just made."],
  ["Quiz me", "Ask me 3 quick questions to test my understanding of this."],
];

const SLASH_COMMANDS = [
  { cmd: "/summarize", desc: "Summarize the conversation or attached text", fill: "Summarize the key points and takeaways above in clear bullet points." },
  { cmd: "/recommend", desc: "Recommend next reads from my library", fill: () => {
    const titles = lib.items.slice(0, 40).map((i) => i.title).join("; ");
    return titles ? `Based on my library (${titles}), recommend 5 things I should read next.` : "Recommend 5 standout books or manga across different genres.";
  } },
  { cmd: "/quiz", desc: "Generate a short quiz on our topic", fill: "Create a 4-question multiple-choice quiz based on what we've been discussing. Wait for my answers before revealing the key." },
  { cmd: "/critique", desc: "Give constructive literary/writing feedback", fill: "Give a thoughtful, constructive critique of the passage above: strengths, pacing, voice, and 2 specific improvements." },
  { cmd: "/translate", desc: "Translate text with nuance notes", fill: "Translate the following into natural English and note any interesting idioms or nuances:\n\n" },
  { cmd: "/clear", desc: "Start a fresh conversation", action: "new" },
  { cmd: "/export", desc: "Download this chat as Markdown", action: "export" },
];

const STYLES = { "": "No style", manga: "manga style, clean ink lines, screentone", watercolor: "soft watercolor illustration", ink: "black ink drawing, cross-hatching", pixel: "pixel art", cover: "book cover design, title space at top, dramatic lighting", cozy: "cozy storybook illustration, warm light" };

function groupChats(list, query = "") {
  const q = query.trim().toLowerCase();
  const filtered = q
    ? list.filter((c) => c.title.toLowerCase().includes(q) || c.msgs.some((m) => m.content.toLowerCase().includes(q)))
    : list;
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startYesterday = startToday - 86400000;
  const groups = { Pinned: [], Today: [], Yesterday: [], Older: [] };
  for (const c of filtered) {
    if (c.pinned) { groups.Pinned.push(c); continue; }
    const t = c.updated || 0;
    if (t >= startToday) groups.Today.push(c);
    else if (t >= startYesterday) groups.Yesterday.push(c);
    else groups.Older.push(c);
  }
  return Object.entries(groups).filter(([, items]) => items.length);
}

function downloadText(filename, text, type = "text/plain;charset=utf-8") {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

function chatToMarkdown(c) {
  const head = `# ${c.title || "Kitsune Chat"}\n\nMode: ${MODES[c.mode || "companion"]?.name || "Reading Companion"}\n\n---\n\n`;
  const body = c.msgs.map((m) => {
    const who = m.role === "user" ? "## You" : `## Kitsune AI${m.meta?.model ? ` (${m.meta.model})` : ""}`;
    const att = m.attachments?.length ? `\n*Attached: ${m.attachments.map((a) => a.name).join(", ")}*\n` : "";
    const rsn = m.reasoning ? `\n<details><summary>Thinking</summary>\n\n${m.reasoning}\n\n</details>\n` : "";
    return `${who}${att}${rsn}\n${m.content}\n`;
  }).join("\n---\n\n");
  return head + body;
}

export async function render(view, _name, params) {
  setCrumbs([["Ask AI", "ai"]]);
  const tab = params?.[0] === "imagine" ? "imagine" : "chat";
  view.innerHTML = `<div class="page ai-page">
    <div class="page-head"><div><p class="eyebrow">Optional · you choose the engine</p><h1 class="h1">Ask AI</h1>
      <p class="lede">Talk about books, get recommendations, explain passages, or imagine pictures. Engine: <strong id="ai-eng-name">${esc(AI.engineName())}</strong> <button class="linkish" type="button" id="ai-pick">change</button></p></div></div>
    <div class="seg" role="tablist"><a class="seg-btn" href="#ai" aria-selected="${tab === "chat"}">${icon("spark")}Chat</a><a class="seg-btn" href="#ai/imagine" aria-selected="${tab === "imagine"}">${icon("star")}Imagine</a></div>
    <div id="ai-main"></div></div>`;
  $("#ai-pick", view).onclick = async () => { await AI.setup(); render(view, _name, params); };
  if (tab === "imagine") return imagine($("#ai-main", view));
  return chatView($("#ai-main", view));
}

async function chatView(box) {
  let chats = settings.incognito ? [] : (await kvGet("aiChats", [])) || [];
  let prefs = (await kvGet("aiChatPrefs", null)) || { mode: "companion", customSys: "", temp: 0.7, useLib: true };
  let cur = chats[0] || null;
  let ctl = null;
  let attachments = [];
  let searchQ = "";
  let stickToBottom = true;
  let speakingId = null;
  let slashIdx = 0;

  box.innerHTML = `<div class="ai-chat" id="ai-shell">
    <div class="ai-scrim" id="ai-scrim" hidden></div>
    <aside class="ai-side" id="ai-side" aria-label="Conversations">
      <div class="ai-side-top">
        <button class="btn btn-accent ai-new-btn" type="button" id="ai-new">${icon("plus")}New chat</button>
        <button class="icon-btn ai-side-close" type="button" id="ai-side-close" aria-label="Close sidebar">${icon("x")}</button>
      </div>
      <div class="ai-search-wrap">
        ${icon("search")}
        <input class="field ai-search" id="ai-search" type="search" placeholder="Search chats…" aria-label="Search chats">
      </div>
      <div class="ai-list" id="ai-list"></div>
      <div class="ai-side-foot">
        ${settings.incognito ? `<p class="hint">Incognito: chats aren't saved.</p>` : ""}
        <div class="ai-side-actions">
          <button type="button" class="btn btn-sm" id="ai-exp-md" title="Export current chat as Markdown">${icon("download")}Export</button>
          <button type="button" class="btn btn-sm" id="ai-clear-all" title="Delete all chats">${icon("trash")}Clear</button>
        </div>
      </div>
    </aside>

    <section class="ai-mainpane">
      <header class="ai-top">
        <div class="ai-top-l">
          <button type="button" class="btn btn-sm ai-mob-chats" id="ai-side-open" aria-label="Open chat list">${icon("list")}Chats</button>
          <button type="button" class="ai-chat-title" id="ai-chat-title" title="Rename chat">New chat</button>
        </div>
        <div class="ai-top-r" id="ai-top">
          <select class="field ai-mode-sel" id="ai-mode" aria-label="AI persona">
            ${Object.entries(MODES).map(([k, m]) => `<option value="${k}" ${prefs.mode === k ? "selected" : ""}>${esc(m.name)}</option>`).join("")}
          </select>
          <button type="button" class="btn btn-sm" id="ai-tune-btn" aria-expanded="false" aria-controls="ai-tune" title="System prompt, library context & temperature">${icon("sliders")}Tune</button>
        </div>
      </header>

      <div class="ai-tune" id="ai-tune" hidden>
        <div class="ai-tune-row">
          <label class="ai-tune-lbl" for="ai-custom-sys">Custom instructions</label>
          <textarea class="field" id="ai-custom-sys" rows="2" placeholder="Optional: e.g. Always include Japanese titles with romaji, or keep answers spoiler-free…">${esc(prefs.customSys || "")}</textarea>
        </div>
        <div class="ai-tune-opts">
          <label class="ai-check"><input type="checkbox" id="ai-use-lib" ${prefs.useLib ? "checked" : ""}><span>Share my Kitsune library titles for context</span></label>
          <label class="ai-temp"><span>Creativity <strong id="ai-temp-val">${Number(prefs.temp ?? 0.7).toFixed(1)}</strong></span>
            <input type="range" id="ai-temp" min="0.1" max="1.2" step="0.1" value="${prefs.temp ?? 0.7}">
          </label>
        </div>
      </div>

      <div class="ai-thread-wrap">
        <div class="ai-thread big" id="ai-th" aria-live="polite"></div>
        <button type="button" class="ai-jump" id="ai-jump" hidden>${icon("back")}Jump to latest</button>
      </div>

      <form class="ai-compose-box" id="ai-f">
        <div class="ai-slash" id="ai-slash" role="listbox" hidden></div>
        <div class="ai-atts" id="ai-atts" hidden></div>
        <div class="ai-compose-row">
          <label for="ai-q" class="sr-only">Message</label>
          <textarea class="field ai-q" id="ai-q" rows="1" placeholder="Ask anything… (type / for commands, Shift+Enter for newline)" aria-label="Message"></textarea>
        </div>
        <div class="ai-compose-bar">
          <div class="ai-compose-tools">
            <button type="button" class="btn btn-sm" id="ai-att-lib" title="Attach a book or manga from your library">${icon("book")}Library</button>
            <button type="button" class="btn btn-sm" id="ai-att-file" title="Attach a .txt, .md, or .json file">${icon("upload")}File</button>
            <input type="file" id="ai-file-in" accept=".txt,.md,.markdown,.json,.csv" hidden>
            <button type="button" class="btn btn-sm" id="ai-improve" title="Ask AI to sharpen your prompt">${icon("spark")}Improve</button>
          </div>
          <div class="ai-compose-right">
            <span class="ai-tokens" id="ai-tokens" aria-hidden="true"></span>
            <button class="btn btn-accent" type="submit" id="ai-send">Send</button>
          </div>
        </div>
      </form>
    </section>
  </div>`;

  const th = $("#ai-th", box);
  const qEl = $("#ai-q", box);
  const sendBtn = $("#ai-send", box);
  const jumpBtn = $("#ai-jump", box);
  const slashEl = $("#ai-slash", box);
  const attsEl = $("#ai-atts", box);
  const shell = $("#ai-shell", box);

  await AI.modelPicker($("#ai-top", box));

  // Fallback for browsers without CSS field-sizing: content
  const autoResize = () => {
    if (CSS.supports?.("field-sizing", "content")) return;
    qEl.style.height = "auto";
    qEl.style.height = Math.min(200, Math.max(40, qEl.scrollHeight)) + "px";
  };

  const save = () => { if (!settings.incognito) kvSet("aiChats", chats.slice(0, 80)); };
  const savePrefs = () => { kvSet("aiChatPrefs", prefs); };

  const setDrawer = (open) => {
    shell.classList.toggle("side-open", open);
    $("#ai-scrim", box).hidden = !open;
  };

  const updateTitleBtn = () => {
    const t = $("#ai-chat-title", box);
    if (t) t.textContent = cur?.title || "New chat";
  };

  const updateTokens = () => {
    const v = qEl.value.trim();
    const attChars = attachments.reduce((s, a) => s + a.text.length, 0);
    const total = v.length + attChars;
    $("#ai-tokens", box).textContent = total ? `~${Math.max(1, Math.round(total / 4))} tok` : "";
  };

  const drawAttachments = () => {
    attsEl.hidden = !attachments.length;
    attsEl.innerHTML = attachments.map((a, i) => `
      <span class="ai-att-chip">
        ${icon(a.kind === "book" ? "book" : "pages")}
        <span>${esc(a.name)}</span>
        <button type="button" data-rm-att="${i}" aria-label="Remove ${esc(a.name)}">${icon("x")}</button>
      </span>`).join("");
    updateTokens();
  };

  const drawList = () => {
    const groups = groupChats(chats, searchQ);
    $("#ai-list", box).innerHTML = groups.map(([label, items]) => `
      <div class="ai-grp">
        <div class="ai-grp-lbl">${esc(label)}</div>
        ${items.map((c) => `
          <div class="ai-li ${cur?.id === c.id ? "on" : ""}">
            <button type="button" class="ai-li-open" data-open="${c.id}">
              ${c.pinned ? `<span class="ai-pin-dot" title="Pinned">★</span>` : ""}${esc(c.title || "Untitled")}
            </button>
            <div class="ai-li-btns">
              <button type="button" class="icon-btn" data-pin="${c.id}" aria-label="${c.pinned ? "Unpin" : "Pin"} chat" title="${c.pinned ? "Unpin" : "Pin"}">${icon("star")}</button>
              <button type="button" class="icon-btn" data-ren="${c.id}" aria-label="Rename chat" title="Rename">${icon("edit")}</button>
              <button type="button" class="icon-btn" data-del="${c.id}" aria-label="Delete chat" title="Delete">${icon("trash")}</button>
            </div>
          </div>`).join("")}
      </div>`).join("") || `<p class="hint">${searchQ ? "No matching chats." : "Your chats appear here."}</p>`;
    updateTitleBtn();
  };

  const renderMsg = (m, idx, isLastBot) => {
    if (m.role === "user") {
      const attHtml = m.attachments?.length
        ? `<div class="ai-msg-atts">${m.attachments.map((a) => `<span class="ai-att-badge">${icon(a.kind === "book" ? "book" : "pages")}${esc(a.name)}</span>`).join("")}</div>`
        : "";
      return `<article class="ai-msg ai-user" data-idx="${idx}">
        ${attHtml}
        <div class="ai-user-body">${esc(m.content)}</div>
        <div class="ai-msg-acts">
          <button type="button" class="ai-act" data-act="copy" title="Copy">${icon("pages")}<span>Copy</span></button>
          <button type="button" class="ai-act" data-act="edit" title="Edit & resend">${icon("edit")}<span>Edit</span></button>
        </div>
      </article>`;
    }
    const rsnHtml = m.reasoning
      ? `<details class="ai-think"><summary>Thought process</summary><div class="ai-think-body">${AI.md(m.reasoning)}</div></details>`
      : "";
    const metaParts = [m.meta?.engine, m.meta?.model, m.meta?.words ? `${m.meta.words} words` : "", m.meta?.secs ? `${m.meta.secs}s` : ""].filter(Boolean);
    const followHtml = isLastBot && !ctl
      ? `<div class="ai-followups">${FOLLOWUPS.map(([lbl], fi) => `<button type="button" class="chip" data-fu="${fi}">${esc(lbl)}</button>`).join("")}</div>`
      : "";
    return `<article class="ai-msg ai-bot" data-idx="${idx}">
      ${rsnHtml}
      <div class="ai-text">${AI.md(m.content)}</div>
      <div class="ai-msg-foot">
        ${metaParts.length ? `<span class="ai-meta">${esc(metaParts.join(" · "))}</span>` : ""}
        <div class="ai-msg-acts">
          <button type="button" class="ai-act" data-act="copy" title="Copy answer">${icon("pages")}<span>Copy</span></button>
          <button type="button" class="ai-act" data-act="regen" title="Regenerate response">${icon("rew")}<span>Regenerate</span></button>
          <button type="button" class="ai-act ${speakingId === idx ? "on" : ""}" data-act="speak" title="Read aloud">${icon("speak")}<span>${speakingId === idx ? "Stop" : "Listen"}</span></button>
          <button type="button" class="ai-act" data-act="delmsg" title="Delete message">${icon("trash")}</button>
        </div>
      </div>
      ${followHtml}
    </article>`;
  };

  const scrollBottom = (force = false) => {
    if (force || stickToBottom) th.scrollTop = th.scrollHeight;
  };

  const drawThread = () => {
    if (!cur || !cur.msgs.length) {
      th.innerHTML = `<div class="ai-welcome">
        <div class="ai-welcome-head">
          <span class="ai-welcome-badge">${icon("spark")} ${esc(MODES[prefs.mode]?.name || "Reading Companion")}</span>
          <h2>What are we reading or writing today?</h2>
          <p class="muted">Attach a book from your library, drop a text file, or type <code>/</code> for quick commands.</p>
        </div>
        <div class="ai-starter-grid">
          ${STARTER_GROUPS.map((g) => `
            <div class="ai-starter-grp">
              <div class="ai-starter-lbl">${esc(g.label)}</div>
              ${g.items.map(([title, sub], ii) => {
                const flatIdx = STARTER_GROUPS.slice(0, STARTER_GROUPS.indexOf(g)).reduce((n, x) => n + x.items.length, 0) + ii;
                return `<button type="button" class="ai-starter-card" data-st="${flatIdx}">
                  <strong>${esc(title)}</strong>
                  <span>${esc(sub)}</span>
                </button>`;
              }).join("")}
            </div>`).join("")}
        </div>
      </div>`;
      jumpBtn.hidden = true;
      return;
    }
    const lastBotIdx = cur.msgs.map((m) => m.role).lastIndexOf("assistant");
    th.innerHTML = cur.msgs.map((m, i) => renderMsg(m, i, i === lastBotIdx)).join("");
    stickToBottom = true;
    scrollBottom(true);
    jumpBtn.hidden = true;
  };

  const buildSystemPrompt = () => {
    const mode = MODES[cur?.mode || prefs.mode] || MODES.companion;
    const parts = [mode.prompt];
    if (prefs.customSys?.trim()) parts.push(`User's custom instructions:\n${prefs.customSys.trim()}`);
    if (prefs.useLib && lib.items.length) {
      const sample = lib.items.slice(0, 40).map((i) => `${i.title}${i.author ? ` by ${i.author}` : ""} [${i.type || "book"}]`).join("; ");
      parts.push(`The user's Kitsune library includes: ${sample}`);
    }
    return parts.join("\n\n");
  };

  const runAssistant = async () => {
    if (!(await AI.ensure())) return;
    $("#ai-eng-name")?.replaceChildren(AI.engineName());
    th.insertAdjacentHTML("beforeend", `<article class="ai-msg ai-bot ai-streaming">
      <span class="ai-status">Starting…</span>
      <details class="ai-think" hidden><summary>Thinking…</summary><div class="ai-think-body"></div></details>
      <div class="ai-text"></div>
    </article>`);
    const bot = th.lastElementChild;
    const out = $(".ai-text", bot);
    const st = $(".ai-status", bot);
    const thinkEl = $(".ai-think", bot);
    const thinkBody = $(".ai-think-body", bot);
    let text = "", reasoning = "";
    const t0 = performance.now();

    ctl = new AbortController();
    sendBtn.textContent = "Stop";
    sendBtn.classList.add("is-stop");
    scrollBottom(true);

    const apiMsgs = [
      { role: "system", content: buildSystemPrompt() },
      ...cur.msgs.slice(-20).map((m) => ({
        role: m.role,
        content: m.attachments?.length
          ? `${m.content}\n\n${m.attachments.map((a) => `--- Attached (${a.name}) ---\n${a.text}`).join("\n\n")}`
          : m.content,
      })),
    ];

    try {
      const modelId = AI.cfg().models?.[AI.cfg().provider] || "";
      await AI.chat(apiMsgs, {
        signal: ctl.signal,
        temperature: Number(prefs.temp ?? 0.7),
        onReasoning: (r) => {
          reasoning += r;
          thinkEl.hidden = false;
          thinkBody.innerHTML = AI.md(reasoning);
          scrollBottom();
        },
        onToken: (t) => {
          text += t;
          st.textContent = "";
          if (thinkEl && !thinkEl.hidden) $("summary", thinkEl).textContent = "Thought process";
          out.innerHTML = AI.md(text);
          scrollBottom();
        },
        onStatus: (s, p) => {
          st.textContent = s ? s + (p != null && p < 1 ? ` ${Math.round(p * 100)}%` : "") : "";
        },
      });
      if (text) {
        const secs = ((performance.now() - t0) / 1000).toFixed(1);
        const words = text.trim().split(/\s+/).filter(Boolean).length;
        cur.msgs.push({
          role: "assistant",
          content: text,
          ...(reasoning ? { reasoning } : {}),
          meta: { engine: AI.engineName(), model: modelId || "", words, secs },
        });
        cur.updated = Date.now();
        save();
      }
    } catch (e) {
      if (e.name !== "AbortError") st.textContent = e.message;
      else if (text) {
        const secs = ((performance.now() - t0) / 1000).toFixed(1);
        const words = text.trim().split(/\s+/).filter(Boolean).length;
        cur.msgs.push({ role: "assistant", content: text, ...(reasoning ? { reasoning } : {}), meta: { engine: AI.engineName(), words, secs } });
        cur.updated = Date.now();
        save();
      }
    } finally {
      ctl = null;
      sendBtn.textContent = "Send";
      sendBtn.classList.remove("is-stop");
      if (cur.msgs.at(-1)?.role === "assistant") drawThread();
    }
  };

  const send = async (q) => {
    if (ctl) return;
    if (!cur) {
      cur = { id: uid("ch-"), title: q.slice(0, 60), mode: prefs.mode, msgs: [], updated: Date.now() };
      chats.unshift(cur);
    }
    const msg = { role: "user", content: q };
    if (attachments.length) {
      msg.attachments = attachments.map((a) => ({ ...a }));
      attachments = [];
      drawAttachments();
    }
    cur.msgs.push(msg);
    cur.updated = Date.now();
    save();
    drawList();
    drawThread();
    await runAssistant();
  };

  // Slash command menu
  const updateSlash = () => {
    const v = qEl.value;
    if (!v.startsWith("/") || v.includes("\n") || v.includes(" ")) { slashEl.hidden = true; return; }
    const matches = SLASH_COMMANDS.filter((c) => c.cmd.startsWith(v.toLowerCase()));
    if (!matches.length) { slashEl.hidden = true; return; }
    slashIdx = Math.min(slashIdx, matches.length - 1);
    slashEl.innerHTML = matches.map((c, i) => `
      <button type="button" class="ai-slash-item ${i === slashIdx ? "on" : ""}" data-slash="${c.cmd}" role="option" aria-selected="${i === slashIdx}">
        <strong>${esc(c.cmd)}</strong><span>${esc(c.desc)}</span>
      </button>`).join("");
    slashEl.hidden = false;
  };

  const applySlash = (cmdName) => {
    const item = SLASH_COMMANDS.find((c) => c.cmd === cmdName);
    slashEl.hidden = true;
    if (!item) return;
    if (item.action === "new") { qEl.value = ""; $("#ai-new", box).click(); return; }
    if (item.action === "export") { qEl.value = ""; $("#ai-exp-md", box).click(); return; }
    const val = typeof item.fill === "function" ? item.fill() : item.fill;
    qEl.value = val;
    autoResize();
    updateTokens();
    qEl.focus();
  };

  // Library attachment modal
  const openLibraryPicker = () => {
    if (!lib.items.length) return toast("Your library is empty.");
    const m = modal({
      title: "Attach from your library",
      wide: true,
      body: `<input class="field" id="ai-lib-q" type="search" placeholder="Filter by title or author…" style="margin-bottom:10px">
        <div class="kb-list" id="ai-lib-list"></div>`,
    });
    const renderItems = (filter = "") => {
      const f = filter.trim().toLowerCase();
      const rows = lib.items.filter((it) => !f || it.title.toLowerCase().includes(f) || (it.author || "").toLowerCase().includes(f)).slice(0, 60);
      $("#ai-lib-list", m.root).innerHTML = rows.map((it) => `
        <button type="button" class="kb-li" data-pick-book="${esc(it.id)}">
          ${icon("book")}
          <span><strong>${esc(it.title)}</strong><small>${esc([it.author, it.series, it.type].filter(Boolean).join(" · "))}</small></span>
        </button>`).join("") || `<p class="hint">No matching titles.</p>`;
    };
    renderItems();
    $("#ai-lib-q", m.root).oninput = (e) => renderItems(e.target.value);
    m.root.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-pick-book]");
      if (!b) return;
      const it = lib.items.find((x) => x.id === b.dataset.pickBook);
      if (!it) return;
      const [prog, hls] = await Promise.all([getProgress(it.id).catch(() => null), getMarks("highlights", it.id).catch(() => [])]);
      const lines = [
        `Title: ${it.title}`,
        it.author ? `Author: ${it.author}` : "",
        it.series ? `Series: ${it.series}` : "",
        it.type ? `Format: ${it.type}` : "",
        prog ? `Reading progress: ${progressPct(prog)}%` : "",
        hls.length ? `Reader highlights:\n${hls.slice(0, 20).map((h) => `- "${h.text}"${h.note ? ` (Note: ${h.note})` : ""}`).join("\n")}` : "",
      ].filter(Boolean).join("\n");
      attachments.push({ kind: "book", name: it.title, text: lines.slice(0, 12000) });
      drawAttachments();
      m.close();
      qEl.focus();
    });
  };

  // File attachment helper
  const attachFile = async (file) => {
    if (!file) return;
    if (file.size > 200_000) return toast("File is too large (max 200 KB for chat context).");
    const text = (await file.text()).slice(0, 14000);
    attachments.push({ kind: "file", name: file.name, text });
    drawAttachments();
  };

  // Events
  th.addEventListener("scroll", () => {
    const dist = th.scrollHeight - th.scrollTop - th.clientHeight;
    stickToBottom = dist < 80;
    jumpBtn.hidden = stickToBottom || !cur?.msgs?.length;
  });
  jumpBtn.onclick = () => { stickToBottom = true; scrollBottom(true); jumpBtn.hidden = true; };

  box.addEventListener("click", async (e) => {
    const cc = e.target.closest("[data-copy-code]");
    if (cc) {
      const code = cc.closest(".ai-code-wrap")?.querySelector("code")?.innerText || "";
      navigator.clipboard?.writeText(code).then(() => { cc.textContent = "Copied"; setTimeout(() => { cc.textContent = "Copy"; }, 1400); });
      return;
    }
    const sl = e.target.closest("[data-slash]");
    if (sl) { applySlash(sl.dataset.slash); return; }
    const rm = e.target.closest("[data-rm-att]");
    if (rm) { attachments.splice(+rm.dataset.rmAtt, 1); drawAttachments(); return; }
    const o = e.target.closest("[data-open]");
    if (o) { cur = chats.find((c) => c.id === o.dataset.open) || null; setDrawer(false); drawList(); drawThread(); return; }
    const pin = e.target.closest("[data-pin]");
    if (pin) {
      const c = chats.find((x) => x.id === pin.dataset.pin);
      if (c) { c.pinned = !c.pinned; save(); drawList(); }
      return;
    }
    const ren = e.target.closest("[data-ren]");
    if (ren) {
      const c = chats.find((x) => x.id === ren.dataset.ren);
      if (!c) return;
      const next = prompt("Rename chat:", c.title);
      if (next && next.trim()) { c.title = next.trim().slice(0, 80); save(); drawList(); }
      return;
    }
    const d = e.target.closest("[data-del]");
    if (d) {
      chats = chats.filter((c) => c.id !== d.dataset.del);
      if (cur?.id === d.dataset.del) cur = chats[0] || null;
      save(); drawList(); drawThread();
      return;
    }
    const st = e.target.closest("[data-st]");
    if (st) {
      const flat = STARTER_GROUPS.flatMap((g) => g.items);
      const item = flat[+st.dataset.st];
      if (item) send(item[2]());
      return;
    }
    const fu = e.target.closest("[data-fu]");
    if (fu) { const item = FOLLOWUPS[+fu.dataset.fu]; if (item) send(item[1]); return; }

    const act = e.target.closest("[data-act]");
    if (act && cur) {
      const msgEl = act.closest("[data-idx]");
      const idx = +msgEl.dataset.idx;
      const msg = cur.msgs[idx];
      if (!msg) return;
      const kind = act.dataset.act;
      if (kind === "copy") {
        navigator.clipboard?.writeText(msg.content).then(() => toast("Copied."));
      } else if (kind === "delmsg") {
        cur.msgs.splice(idx, 1); save(); drawThread();
      } else if (kind === "regen" && !ctl) {
        cur.msgs = cur.msgs.slice(0, idx);
        save(); drawThread(); await runAssistant();
      } else if (kind === "speak") {
        if (!("speechSynthesis" in window)) return toast("Speech isn't supported in this browser.");
        window.speechSynthesis.cancel();
        if (speakingId === idx) { speakingId = null; drawThread(); return; }
        const u = new SpeechSynthesisUtterance(msg.content.replace(/```[\s\S]*?```/g, " code block ").replace(/[*_`#>]/g, ""));
        speakingId = idx;
        u.onend = u.onerror = () => { if (speakingId === idx) { speakingId = null; drawThread(); } };
        window.speechSynthesis.speak(u);
        drawThread();
      } else if (kind === "edit" && !ctl) {
        const body = $(".ai-user-body", msgEl);
        if (!body || $(".ai-edit-wrap", msgEl)) return;
        body.hidden = true;
        msgEl.insertAdjacentHTML("beforeend", `<div class="ai-edit-wrap"><textarea class="field" rows="2">${esc(msg.content)}</textarea><div class="ai-edit-acts"><button type="button" class="btn btn-sm btn-accent" data-edit-save>Save &amp; Resend</button><button type="button" class="btn btn-sm" data-edit-cancel>Cancel</button></div></div>`);
        const ta = $(".ai-edit-wrap textarea", msgEl);
        ta.focus();
        $("[data-edit-cancel]", msgEl).onclick = () => drawThread();
        $("[data-edit-save]", msgEl).onclick = async () => {
          const val = ta.value.trim(); if (!val) return;
          cur.msgs = cur.msgs.slice(0, idx);
          save();
          await send(val);
        };
      }
    }
  });

  $("#ai-new", box).onclick = () => { cur = null; setDrawer(false); drawList(); drawThread(); qEl.focus(); };
  $("#ai-side-open", box).onclick = () => setDrawer(true);
  $("#ai-side-close", box).onclick = () => setDrawer(false);
  $("#ai-scrim", box).onclick = () => setDrawer(false);
  $("#ai-search", box).oninput = (e) => { searchQ = e.target.value; drawList(); };

  $("#ai-chat-title", box).onclick = () => {
    if (!cur) return;
    const next = prompt("Rename chat:", cur.title);
    if (next && next.trim()) { cur.title = next.trim().slice(0, 80); save(); drawList(); }
  };

  $("#ai-mode", box).onchange = (e) => {
    prefs.mode = e.target.value;
    if (cur) cur.mode = prefs.mode;
    savePrefs(); save();
    if (!cur?.msgs?.length) drawThread();
  };

  $("#ai-tune-btn", box).onclick = (e) => {
    const panel = $("#ai-tune", box);
    const open = panel.hidden;
    panel.hidden = !open;
    e.currentTarget.setAttribute("aria-expanded", String(open));
  };
  $("#ai-custom-sys", box).oninput = (e) => { prefs.customSys = e.target.value; savePrefs(); };
  $("#ai-use-lib", box).onchange = (e) => { prefs.useLib = e.target.checked; savePrefs(); };
  $("#ai-temp", box).oninput = (e) => {
    prefs.temp = parseFloat(e.target.value);
    $("#ai-temp-val", box).textContent = prefs.temp.toFixed(1);
    savePrefs();
  };

  $("#ai-exp-md", box).onclick = () => {
    if (!cur || !cur.msgs.length) return toast("Nothing to export yet.");
    const slug = (cur.title || "kitsune-chat").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "chat";
    downloadText(`${slug}.md`, chatToMarkdown(cur), "text/markdown;charset=utf-8");
  };
  $("#ai-clear-all", box).onclick = () => {
    if (!chats.length) return;
    if (!confirm("Delete all saved AI chats?")) return;
    chats = []; cur = null; save(); drawList(); drawThread();
  };

  $("#ai-att-lib", box).onclick = openLibraryPicker;
  $("#ai-att-file", box).onclick = () => $("#ai-file-in", box).click();
  $("#ai-file-in", box).onchange = (e) => { attachFile(e.target.files?.[0]); e.target.value = ""; };

  // Drag & drop text files onto composer
  const formEl = $("#ai-f", box);
  formEl.addEventListener("dragover", (e) => { e.preventDefault(); formEl.classList.add("drag-over"); });
  formEl.addEventListener("dragleave", () => formEl.classList.remove("drag-over"));
  formEl.addEventListener("drop", (e) => {
    e.preventDefault();
    formEl.classList.remove("drag-over");
    const f = e.dataTransfer?.files?.[0];
    if (f) attachFile(f);
  });

  $("#ai-improve", box).onclick = async () => {
    const raw = qEl.value.trim();
    if (!raw) return toast("Type a rough prompt first.");
    if (!(await AI.ensure())) return;
    const btn = $("#ai-improve", box);
    btn.disabled = true; btn.textContent = "Improving…";
    try {
      const improved = await AI.chat([
        { role: "system", content: "Rewrite the user's prompt to be clearer, more specific, and better structured for an AI assistant. Preserve their intent. Reply with only the improved prompt." },
        { role: "user", content: raw },
      ]);
      if (improved.trim()) { qEl.value = improved.trim(); autoResize(); updateTokens(); }
    } catch (err) { toast(err.message); }
    btn.disabled = false; btn.innerHTML = `${icon("spark")}Improve`;
  };

  qEl.addEventListener("input", () => { autoResize(); updateTokens(); updateSlash(); });
  qEl.addEventListener("keydown", (e) => {
    if (!slashEl.hidden) {
      const items = $$(".ai-slash-item", slashEl);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        slashIdx = (slashIdx + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        updateSlash();
        return;
      }
      if (e.key === "Tab" || (e.key === "Enter" && !e.isComposing && e.keyCode !== 229)) {
        e.preventDefault();
        const active = items[slashIdx];
        if (active) applySlash(active.dataset.slash);
        return;
      }
      if (e.key === "Escape") { slashEl.hidden = true; return; }
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (e.isComposing || e.keyCode === 229) return;
      formEl.requestSubmit();
    }
  });

  formEl.onsubmit = (e) => {
    e.preventDefault();
    if (ctl) return ctl.abort();
    const q = qEl.value.trim();
    if (!q) return;
    qEl.value = "";
    slashEl.hidden = true;
    autoResize();
    updateTokens();
    send(q);
  };

  drawList();
  drawThread();
  return () => { ctl?.abort(); window.speechSynthesis?.cancel(); };
}

async function imagine(box) {
  let saved = settings.incognito ? [] : (await kvGet("aiImages", [])) || [];
  box.innerHTML = `<form class="ai-img-form" id="im-f"><textarea class="field" id="im-p" rows="2" placeholder="A fox librarian reading by lantern light…" required aria-label="Describe a picture"></textarea>
      <div class="toolbar" style="margin:0"><select class="field" id="im-size" aria-label="Shape">${Object.entries(AI.IMAGE_SIZES).map(([k, v]) => `<option value="${k}">${v[2]}</option>`).join("")}</select>
      <select class="field" id="im-style" aria-label="Style">${Object.entries(STYLES).map(([k]) => `<option value="${k}">${k ? k[0].toUpperCase() + k.slice(1) : "No style"}</option>`).join("")}</select>
      <select class="field" id="im-model" aria-label="Picture model"><option value="flux">Flux (best)</option><option value="turbo">Turbo (fast)</option></select>
      <button class="btn btn-accent">${icon("star")}Imagine 4</button><button class="btn" type="button" id="im-boost" title="Let the AI engine write a richer prompt">Improve prompt</button></div>
      <p class="hint" style="margin:0">Pictures are made by Pollinations (pollinations.ai): your description is sent to them.</p></form>
    <div class="ai-grid" id="im-new"></div><h3 class="h3" ${saved.length ? "" : "hidden"} id="im-h">Saved pictures</h3><div class="ai-grid" id="im-saved"></div>`;
  const card = (x, keep) => `<figure class="ai-pic"><img ${keep ? "loading=\"lazy\" src" : "data-src"}="${esc(AI.imageUrl(x.prompt, x))}" alt="${esc(x.prompt)}">${keep ? "" : "<span class=\"ai-wait\">Waiting…</span>"}<figcaption><button class="icon-btn" type="button" data-dl="${esc(AI.imageUrl(x.prompt, x))}" aria-label="Download">${icon("download")}</button>${keep ? `<button class="icon-btn" type="button" data-unsave="${x.seed}" aria-label="Remove">${icon("trash")}</button>` : `<button class="icon-btn" type="button" data-save='${esc(JSON.stringify(x))}' aria-label="Save">${icon("bookmark")}</button>`}</figcaption></figure>`;
  let batch = 0;
  const drawSaved = () => { $("#im-saved", box).innerHTML = saved.map((x) => card(x, true)).join(""); $("#im-h", box).hidden = !saved.length; };
  $("#im-f", box).onsubmit = (e) => {
    e.preventDefault();
    const style = STYLES[$("#im-style", box).value] || "", prompt = [$("#im-p", box).value.trim(), style].filter(Boolean).join(", ");
    const opts = { size: $("#im-size", box).value, model: $("#im-model", box).value };
    $("#im-new", box).innerHTML = Array.from({ length: 4 }, () => card({ prompt, ...opts, seed: Math.floor(Math.random() * 1e9) }, false)).join("");
    const run = ++batch, imgs = [...box.querySelectorAll("#im-new img[data-src]")];
    (async () => { for (const im of imgs) { if (run !== batch) return; const w = im.nextElementSibling; if (w) w.textContent = "Painting…"; await new Promise((ok) => { im.onload = im.onerror = ok; im.src = im.dataset.src; }); if (w) w.textContent = im.naturalWidth ? "" : "Couldn't make this one"; if (!im.naturalWidth) im.hidden = true; } })();
  };
  $("#im-boost", box).onclick = async () => {
    const p = $("#im-p", box); if (!p.value.trim() || !(await AI.ensure())) return;
    const b = $("#im-boost", box); b.disabled = true; b.textContent = "Improving…";
    try { const t = await AI.chat([{ role: "system", content: "Rewrite the user's picture idea as one vivid, specific image-generation prompt under 60 words. Reply with the prompt only." }, { role: "user", content: p.value }]); if (t.trim()) p.value = t.trim().replace(/^"|"$/g, ""); } catch (err) { toast(err.message); }
    b.disabled = false; b.textContent = "Improve prompt";
  };
  box.addEventListener("click", async (e) => {
    const s = e.target.closest("[data-save]"), u = e.target.closest("[data-unsave]"), d = e.target.closest("[data-dl]");
    if (s) { if (settings.incognito) return toast("Incognito: pictures aren't saved."); saved.unshift(JSON.parse(s.dataset.save)); kvSet("aiImages", saved.slice(0, 200)); drawSaved(); toast("Saved."); }
    if (u) { saved = saved.filter((x) => String(x.seed) !== u.dataset.unsave); kvSet("aiImages", saved); drawSaved(); }
    if (d) { try { const r = await fetch(d.dataset.dl); const blob = await r.blob(); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "kitsune-imagine.jpg"; document.body.append(a); a.click(); a.remove(); } catch { window.open(d.dataset.dl, "_blank", "noopener"); } }
  });
  drawSaved();
}
