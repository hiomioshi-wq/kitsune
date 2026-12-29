// Clean, focused AI Helper view (replaces bloated agent.js & sub-engines)
import { $, esc, icon, toast } from "../util.js";
import { lib } from "../store.js";
import { setCrumbs } from "../main.js";
import { chat, cfg, engineName, modelPicker, md, ensure } from "../ai.js";

const HIST_KEY = "kitsune.aiChat.v1";

function loadHist() {
  try { return JSON.parse(localStorage.getItem(HIST_KEY) || "[]").slice(-30); } catch { return []; }
}
function saveHist(list) {
  try { localStorage.setItem(HIST_KEY, JSON.stringify(list.filter((m) => !m.isError).slice(-30))); } catch {}
}

export async function render(view) {
  setCrumbs([["AI Helper", "ai"]], view);
  const messages = loadHist();
  const titles = (lib.items || []).slice(0, 40).map((it) => it.title).filter(Boolean);
  let ctrl = null;

  view.innerHTML = `
    <div class="page" style="max-width:860px">
      <div class="page-head">
        <div>
          <h1 class="h1">AI Helper</h1>
          <p class="muted" style="margin:4px 0 0">Chat for recommendations, summaries, and reading questions · <span id="ai-eng">${esc(engineName())}</span></p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-sm" type="button" id="ai-model">${icon("sliders")}Model</button>
          <button class="btn btn-sm" type="button" id="ai-clear">${icon("trash")}Clear</button>
          <a class="btn btn-sm" href="#settings/ai">${icon("gear")}Settings</a>
        </div>
      </div>

      <div id="ai-log" style="display:grid;gap:12px;margin:18px 0;min-height:240px;max-height:58vh;overflow:auto;padding:16px;border-radius:14px;background:var(--surface);border:1px solid var(--line)"></div>

      <form id="ai-form" style="display:flex;gap:8px;align-items:flex-end">
        <textarea class="field" id="ai-input" rows="2" placeholder="Ask about a book, request recommendations, or summarize a concept…" style="flex:1;resize:vertical"></textarea>
        <button class="btn btn-accent" type="submit" id="ai-send">${icon("spark")}Send</button>
        <button class="btn" type="button" id="ai-stop" hidden>Stop</button>
      </form>
    </div>
  `;

  const log = $("#ai-log", view);
  const input = $("#ai-input", view);
  const sendBtn = $("#ai-send", view);
  const stopBtn = $("#ai-stop", view);
  const engEl = $("#ai-eng", view);

  const paint = () => {
    if (!messages.length) {
      log.innerHTML = `<div class="muted" style="text-align:center;margin:auto">Ask anything about reading, manga, or your library.</div>`;
      return;
    }
    log.innerHTML = messages.map((m) => `
      <div style="justify-self:${m.role === "user" ? "end" : "start"};max-width:85%;padding:10px 14px;border-radius:12px;background:${m.role === "user" ? "var(--accent)" : "var(--bg)"};color:${m.role === "user" ? "#fff" : "var(--fg)"};border:1px solid var(--line);line-height:1.5;font-size:14px">${m.role === "user" ? esc(m.content) : md(m.content)}</div>
    `).join("");
    log.scrollTop = log.scrollHeight;
  };
  paint();

  $("#ai-model", view).onclick = async (e) => {
    await modelPicker(e.currentTarget);
    engEl.textContent = engineName();
  };
  $("#ai-clear", view).onclick = () => {
    ctrl?.abort();
    messages.length = 0;
    saveHist(messages);
    paint();
  };
  stopBtn.onclick = () => ctrl?.abort();

  $("#ai-form", view).onsubmit = async (e) => {
    e.preventDefault();
    if (ctrl) return;
    const prompt = input.value.trim();
    if (!prompt) return;
    if (!cfg().provider) {
      const ok = await ensure();
      engEl.textContent = engineName();
      if (!ok) return;
    }
    input.value = "";
    messages.push({ role: "user", content: prompt });
    const bot = { role: "assistant", content: "…" };
    messages.push(bot);
    paint();

    sendBtn.disabled = true;
    stopBtn.hidden = false;
    ctrl = new AbortController();
    let acc = "";
    try {
      const ctx = titles.length ? `User library includes: ${titles.join(", ")}.` : "";
      const apiMsgs = [
        { role: "system", content: `You are Kitsune, a concise, helpful reading assistant. ${ctx}` },
        ...messages.slice(0, -1).filter((m) => !m.isError),
      ];
      let streamRaf = 0;
      const out = await chat(apiMsgs, {
        signal: ctrl.signal,
        onToken: (tok) => {
          acc += tok;
          bot.content = acc;
          if (!streamRaf) {
            streamRaf = requestAnimationFrame(() => {
              streamRaf = 0;
              const last = log.lastElementChild;
              if (last && bot.role === "assistant") {
                last.innerHTML = md(bot.content);
                log.scrollTop = log.scrollHeight;
              } else {
                paint();
              }
            });
          }
        },
      });
      if (streamRaf) cancelAnimationFrame(streamRaf);
      bot.content = acc || (typeof out === "string" ? out : out?.text || "No response.");
      saveHist(messages);
      paint();
    } catch (err) {
      if (err?.name === "AbortError") {
        bot.content = acc || "(Stopped)";
        if (acc) saveHist(messages);
        else bot.isError = true;
      } else {
        bot.isError = true;
        bot.content = `Error: ${err?.message || "Could not reach AI provider."}`;
        toast(err?.message || "AI request failed");
      }
      paint();
    } finally {
      sendBtn.disabled = false;
      stopBtn.hidden = true;
      ctrl = null;
      input.focus();
    }
  };
  return () => ctrl?.abort();
}

export async function renderTool(_id, view) {
  return render(view);
}
