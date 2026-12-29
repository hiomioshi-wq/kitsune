// Persistent community extension registry stored in data/extensions.json.
import fsp from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { HttpError } from "./core.js";

const VALID_KINDS = new Set(["app", "userscript", "userstyle", "source", "theme"]);
const MAX_CODE_LEN = 250_000;

export class ExtensionStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.data = { extensions: [], stats: {} };
    this._loaded = false;
  }

  async load() {
    if (this._loaded) return this.data;
    if (this._loadPromise) return this._loadPromise;
    this._loadPromise = (async () => {
      try {
        const raw = await fsp.readFile(this.filePath, "utf8");
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.extensions)) {
          this.data = {
            extensions: parsed.extensions,
            stats: parsed.stats && typeof parsed.stats === "object" ? parsed.stats : {},
          };
        }
      } catch {
        this.data = { extensions: [], stats: {} };
      }
      this._loaded = true;
      return this.data;
    })();
    return this._loadPromise;
  }

  async save() {
    const run = async () => {
      await fsp.mkdir(path.dirname(this.filePath), { recursive: true });
      const tmp = `${this.filePath}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`;
      await fsp.writeFile(tmp, JSON.stringify(this.data, null, 2), "utf8");
      await fsp.rename(tmp, this.filePath);
    };
    this._saveQueue = (this._saveQueue || Promise.resolve()).then(run, run);
    return this._saveQueue;
  }

  async list() {
    await this.load();
    return {
      extensions: this.data.extensions,
      stats: this.data.stats,
    };
  }

  async submit(payload) {
    await this.load();
    if (!payload || typeof payload !== "object") throw new HttpError(400, "Invalid extension payload.");

    const kind = String(payload.kind || "").trim().toLowerCase();
    if (!VALID_KINDS.has(kind)) throw new HttpError(400, "Extension kind must be app, userscript, userstyle, source, or theme.");

    const name = String(payload.name || "").trim().slice(0, 80);
    if (name.length < 2) throw new HttpError(400, "Extension name must be at least 2 characters.");

    const tagline = String(payload.tagline || "").trim().slice(0, 140);
    const description = String(payload.description || "").trim().slice(0, 4000);
    const author = String(payload.author || "Community Maker").trim().slice(0, 60) || "Community Maker";
    const version = String(payload.version || "1.0.0").trim().slice(0, 24) || "1.0.0";
    const icon = String(payload.icon || "spark").trim().slice(0, 32);
    const accent = /^#[0-9a-fA-F]{3,8}$/.test(String(payload.accent || "")) ? String(payload.accent) : "#f2a03f";
    const tags = Array.isArray(payload.tags)
      ? payload.tags.map((t) => String(t).trim().toLowerCase().slice(0, 24)).filter(Boolean).slice(0, 8)
      : [];

    const code = String(payload.code || "");
    if (!code.trim() && kind !== "source") throw new HttpError(400, "Extension code cannot be empty.");
    if (code.length > MAX_CODE_LEN) throw new HttpError(413, "Extension code exceeds 250 KB limit.");

    let sourceConfig = null;
    if (kind === "source") {
      if (!payload.sourceConfig || typeof payload.sourceConfig !== "object") {
        throw new HttpError(400, "Source extensions require sourceConfig.");
      }
      if (JSON.stringify(payload.sourceConfig).length > 50_000) {
        throw new HttpError(413, "sourceConfig exceeds the 50 KB limit.");
      }
      sourceConfig = payload.sourceConfig;
    }

    let themeConfig = null;
    if (kind === "theme") {
      themeConfig = {
        mode: payload.themeConfig?.mode === "light" ? "light" : "dark",
        accent: /^#[0-9a-fA-F]{3,8}$/.test(String(payload.themeConfig?.accent || "")) ? payload.themeConfig.accent : accent,
      };
    }

    const permissions = Array.isArray(payload.permissions)
      ? payload.permissions.map((p) => String(p).trim().slice(0, 40)).filter(Boolean).slice(0, 12)
      : [];

    const now = Date.now();
    const id = payload.id && /^[a-z0-9-]{4,64}$/.test(String(payload.id))
      ? String(payload.id)
      : `ext-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28) || "item"}-${crypto.randomBytes(3).toString("hex")}`;

    const existingIdx = this.data.extensions.findIndex((e) => e.id === id);
    const record = {
      id,
      kind,
      name,
      tagline: tagline || description.split("\n")[0].slice(0, 120) || "Community extension for Kitsune",
      description: description || tagline || "Submitted by the Kitsune community.",
      author,
      version,
      icon,
      accent,
      tags,
      permissions,
      code,
      sourceConfig,
      themeConfig,
      community: true,
      createdAt: existingIdx >= 0 ? this.data.extensions[existingIdx].createdAt : now,
      updatedAt: now,
    };

    if (existingIdx >= 0) this.data.extensions[existingIdx] = record;
    else this.data.extensions.unshift(record);

    if (!this.data.stats[id]) {
      this.data.stats[id] = { installs: 1, reviews: [] };
    }
    await this.save();
    return { extension: record, stats: this.data.stats[id] };
  }

  async install(id) {
    await this.load();
    const cleanId = String(id || "").trim().slice(0, 80);
    if (!cleanId) throw new HttpError(400, "Missing extension id.");
    if (!this.data.stats[cleanId]) this.data.stats[cleanId] = { installs: 0, reviews: [] };
    this.data.stats[cleanId].installs = (this.data.stats[cleanId].installs || 0) + 1;
    await this.save();
    return this.data.stats[cleanId];
  }

  async review(id, payload) {
    await this.load();
    const cleanId = String(id || "").trim().slice(0, 80);
    if (!cleanId) throw new HttpError(400, "Missing extension id.");
    const rating = Math.max(1, Math.min(5, Math.round(Number(payload?.rating) || 5)));
    const author = String(payload?.author || "Reader").trim().slice(0, 50) || "Reader";
    const comment = String(payload?.comment || "").trim().slice(0, 800);
    if (!comment) throw new HttpError(400, "Please write a short review comment.");

    if (!this.data.stats[cleanId]) this.data.stats[cleanId] = { installs: 0, reviews: [] };
    const review = {
      id: crypto.randomBytes(4).toString("hex"),
      author,
      rating,
      comment,
      createdAt: Date.now(),
    };
    this.data.stats[cleanId].reviews.unshift(review);
    this.data.stats[cleanId].reviews = this.data.stats[cleanId].reviews.slice(0, 100);
    await this.save();
    return { review, stats: this.data.stats[cleanId] };
  }

  async remove(id) {
    await this.load();
    const cleanId = String(id || "").trim().slice(0, 80);
    const before = this.data.extensions.length;
    this.data.extensions = this.data.extensions.filter((e) => e.id !== cleanId);
    if (this.data.extensions.length === before) throw new HttpError(404, "Extension not found.");
    delete this.data.stats[cleanId];
    await this.save();
    return { ok: true, id: cleanId };
  }
}
