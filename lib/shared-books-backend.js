// Global Shared Books backend adapter shared by server.js and api/router.js (Vercel).
// Zero external dependencies. Auto-selects the first configured persistent store:
//   1. Supabase Storage (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY [+ SUPABASE_BOOKS_BUCKET])
//   2. Upstash Redis / Vercel KV REST (KV_REST_API_URL/TOKEN or UPSTASH_REDIS_REST_URL/TOKEN)
//   3. Filesystem (data/shared-books locally, /tmp/kitsune-shared-books on serverless)
import path from "node:path";
import crypto from "node:crypto";
import { HttpError } from "./core.js";
import { SharedBooksStore } from "./shared-books-store.js";

const VALID_FORMATS = new Set(["epub", "pdf", "txt", "md", "cbz", "zip"]);
const MAX_FILE_BYTES = 12 * 1024 * 1024;
const FORMAT_MIME = {
  epub: "application/epub+zip",
  pdf: "application/pdf",
  txt: "text/plain; charset=utf-8",
  md: "text/markdown; charset=utf-8",
  cbz: "application/vnd.comicbook+zip",
  zip: "application/zip",
};

function safeExt(format, fileName = "") {
  const f = String(format || "").trim().toLowerCase().replace(/^\./, "");
  if (VALID_FORMATS.has(f)) return f;
  const fromName = path.extname(String(fileName || "")).toLowerCase().replace(/^\./, "");
  if (VALID_FORMATS.has(fromName)) return fromName;
  return "";
}

function normalizePublishPayload(payload) {
  if (!payload || typeof payload !== "object") throw new HttpError(400, "Invalid book payload.");
  if (payload.tier !== "premium") throw new HttpError(403, "Kitsune Premium is required to share books globally.");
  const title = String(payload.title || "").trim().slice(0, 140);
  if (title.length < 2) throw new HttpError(400, "Book title must be at least 2 characters.");
  const author = String(payload.author || "").trim().slice(0, 100) || "Unknown author";
  const description = String(payload.description || "").trim().slice(0, 1200);
  const sharedBy = String(payload.sharedBy || "Premium Member").trim().slice(0, 60) || "Premium Member";
  const tags = Array.isArray(payload.tags)
    ? payload.tags.map((t) => String(t).trim().slice(0, 32)).filter(Boolean).slice(0, 8)
    : String(payload.tags || "").split(",").map((t) => t.trim().slice(0, 32)).filter(Boolean).slice(0, 8);
  const ext = safeExt(payload.format, payload.fileName);
  if (!ext) throw new HttpError(400, "Format must be EPUB, PDF, TXT, MD, CBZ, or ZIP.");

  let fileBuf;
  if (typeof payload.contentBase64 === "string" && payload.contentBase64.length > 0) {
    const b64 = payload.contentBase64.replace(/^data:[^;]+;base64,/, "");
    if (b64.length > Math.ceil((MAX_FILE_BYTES * 4) / 3) + 64) {
      throw new HttpError(413, "Shared book exceeds the 12 MB limit.");
    }
    fileBuf = Buffer.from(b64, "base64");
  } else if (typeof payload.text === "string" && payload.text.trim().length > 0 && (ext === "txt" || ext === "md")) {
    fileBuf = Buffer.from(payload.text, "utf8");
  } else {
    throw new HttpError(400, "Please attach a book file or paste book text.");
  }
  if (!fileBuf.length) throw new HttpError(400, "Book file is empty.");
  if (fileBuf.length > MAX_FILE_BYTES) throw new HttpError(413, "Shared book exceeds the 12 MB limit.");

  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28) || "book";
  const id = `sb-${slug}-${crypto.randomBytes(4).toString("hex")}`;
  const safeName = String(payload.fileName || `${slug}.${ext}`).replace(/[/\\?%*:|"<>`\r\n]/g, "_").slice(0, 120);
  const record = {
    id,
    title,
    author,
    description,
    tags,
    format: ext,
    fileName: safeName,
    size: fileBuf.length,
    sharedBy,
    sharedById: String(payload.sharedById || "").trim().slice(0, 80),
    tier: "premium",
    downloads: 0,
    createdAt: Date.now(),
  };
  return { record, fileBuf, ext };
}

function filterBooks(books, q = {}) {
  let out = (Array.isArray(books) ? books : []).slice();
  const term = String(q.q || "").trim().toLowerCase();
  if (term) {
    out = out.filter((b) =>
      `${b.title} ${b.author} ${b.description} ${b.sharedBy} ${(b.tags || []).join(" ")}`.toLowerCase().includes(term)
    );
  }
  const fmt = String(q.format || "").trim().toLowerCase();
  if (fmt && VALID_FORMATS.has(fmt)) out = out.filter((b) => b.format === fmt);
  out.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  return out;
}

// ---------- Supabase Storage adapter ----------
function createSupabaseBackend() {
  const url = String(process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const key = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "");
  const bucket = String(process.env.SUPABASE_BOOKS_BUCKET || "kitsune-shared-books");
  const headers = { Authorization: `Bearer ${key}`, apikey: key };
  const INDEX_OBJ = "index.json";

  async function readIndex() {
    const r = await fetch(`${url}/storage/v1/object/${bucket}/${INDEX_OBJ}`, { headers });
    if (r.status === 404 || r.status === 400) return [];
    if (!r.ok) throw new HttpError(502, `Supabase read failed (${r.status}).`);
    const data = await r.json().catch(() => null);
    return Array.isArray(data?.books) ? data.books : [];
  }

  async function writeIndex(books) {
    const r = await fetch(`${url}/storage/v1/object/${bucket}/${INDEX_OBJ}`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json", "x-upsert": "true" },
      body: JSON.stringify({ books }),
    });
    if (!r.ok) throw new HttpError(502, `Supabase index write failed (${r.status}).`);
  }

  let indexQueue = Promise.resolve();
  const withIndexLock = (fn) => {
    const run = () => fn();
    const p = indexQueue.then(run, run);
    indexQueue = p.catch(() => {});
    return p;
  };

  return {
    backend: "supabase",
    persistent: true,
    async list(q) {
      const books = filterBooks(await readIndex(), q);
      return { books, total: books.length, backend: "supabase", persistent: true };
    },
    async get(id) {
      const b = (await readIndex()).find((x) => x.id === id);
      if (!b) throw new HttpError(404, "Shared book not found.");
      return b;
    },
    async getFile(id) {
      const b = await this.get(id);
      const r = await fetch(`${url}/storage/v1/object/${bucket}/files/${b.id}.${b.format}`, { headers });
      if (!r.ok) throw new HttpError(404, "Book file not found in cloud storage.");
      return { body: Buffer.from(await r.arrayBuffer()), type: FORMAT_MIME[b.format] || "application/octet-stream", fileName: b.fileName };
    },
    async publish(payload) {
      const { record, fileBuf, ext } = normalizePublishPayload(payload);
      const objPath = `files/${record.id}.${ext}`;
      const up = await fetch(`${url}/storage/v1/object/${bucket}/${objPath}`, {
        method: "POST",
        headers: { ...headers, "Content-Type": FORMAT_MIME[ext] || "application/octet-stream", "x-upsert": "true" },
        body: fileBuf,
      });
      if (!up.ok) throw new HttpError(502, `Supabase upload failed (${up.status}).`);
      try {
        await withIndexLock(async () => {
          const books = await readIndex();
          books.unshift(record);
          await writeIndex(books);
        });
      } catch (err) {
        await fetch(`${url}/storage/v1/object/${bucket}/${objPath}`, { method: "DELETE", headers }).catch(() => {});
        throw err;
      }
      return { book: record, backend: "supabase", persistent: true };
    },
    async recordDownload(id) {
      return withIndexLock(async () => {
        const books = await readIndex();
        const b = books.find((x) => x.id === id);
        if (!b) throw new HttpError(404, "Shared book not found.");
        b.downloads = (b.downloads || 0) + 1;
        await writeIndex(books);
        return { id: b.id, downloads: b.downloads };
      });
    },
    async remove(id) {
      const removed = await withIndexLock(async () => {
        const books = await readIndex();
        const idx = books.findIndex((x) => x.id === id);
        if (idx < 0) throw new HttpError(404, "Shared book not found.");
        const [item] = books.splice(idx, 1);
        await writeIndex(books);
        return item;
      });
      await fetch(`${url}/storage/v1/object/${bucket}/files/${removed.id}.${removed.format}`, { method: "DELETE", headers }).catch(() => {});
      return { ok: true, id };
    },
  };
}

// ---------- Upstash Redis / Vercel KV REST adapter ----------
function createUpstashBackend() {
  const url = String(process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/+$/, "");
  const token = String(process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "");
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  const INDEX_KEY = "kitsune:shared_books:index";
  const fileKey = (id) => `kitsune:shared_books:file:${id}`;

  async function cmd(args) {
    const r = await fetch(url, { method: "POST", headers, body: JSON.stringify(args) });
    if (!r.ok) throw new HttpError(502, `KV backend failed (${r.status}).`);
    const data = await r.json();
    if (data?.error) throw new HttpError(502, `KV error: ${data.error}`);
    return data?.result ?? null;
  }

  async function readIndex() {
    const raw = await cmd(["GET", INDEX_KEY]);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  let indexQueue = Promise.resolve();
  const withIndexLock = (fn) => {
    const run = () => fn();
    const p = indexQueue.then(run, run);
    indexQueue = p.catch(() => {});
    return p;
  };

  return {
    backend: "upstash",
    persistent: true,
    async list(q) {
      const books = filterBooks(await readIndex(), q);
      return { books, total: books.length, backend: "upstash", persistent: true };
    },
    async get(id) {
      const b = (await readIndex()).find((x) => x.id === id);
      if (!b) throw new HttpError(404, "Shared book not found.");
      return b;
    },
    async getFile(id) {
      const b = await this.get(id);
      const b64 = await cmd(["GET", fileKey(id)]);
      if (!b64) throw new HttpError(404, "Book file not found in KV storage.");
      return { body: Buffer.from(b64, "base64"), type: FORMAT_MIME[b.format] || "application/octet-stream", fileName: b.fileName };
    },
    async publish(payload) {
      const { record, fileBuf } = normalizePublishPayload(payload);
      await cmd(["SET", fileKey(record.id), fileBuf.toString("base64")]);
      try {
        await withIndexLock(async () => {
          const books = await readIndex();
          books.unshift(record);
          await cmd(["SET", INDEX_KEY, JSON.stringify(books)]);
        });
      } catch (err) {
        await cmd(["DEL", fileKey(record.id)]).catch(() => {});
        throw err;
      }
      return { book: record, backend: "upstash", persistent: true };
    },
    async recordDownload(id) {
      return withIndexLock(async () => {
        const books = await readIndex();
        const b = books.find((x) => x.id === id);
        if (!b) throw new HttpError(404, "Shared book not found.");
        b.downloads = (b.downloads || 0) + 1;
        await cmd(["SET", INDEX_KEY, JSON.stringify(books)]);
        return { id: b.id, downloads: b.downloads };
      });
    },
    async remove(id) {
      await withIndexLock(async () => {
        const books = await readIndex();
        const idx = books.findIndex((x) => x.id === id);
        if (idx < 0) throw new HttpError(404, "Shared book not found.");
        books.splice(idx, 1);
        await cmd(["SET", INDEX_KEY, JSON.stringify(books)]);
      });
      await cmd(["DEL", fileKey(id)]).catch(() => {});
      return { ok: true, id };
    },
  };
}

let cachedFsStore = null;
function getFsBackend(dataDir) {
  const dir = dataDir || (process.env.VERCEL ? "/tmp/kitsune-shared-books" : path.join(process.cwd(), "data"));
  const indexPath = path.join(dir, "shared-books.json");
  const filesDir = path.join(dir, "shared-books");
  if (!cachedFsStore || cachedFsStore.indexPath !== indexPath) {
    cachedFsStore = new SharedBooksStore(indexPath, filesDir);
  }
  const isServerless = !!process.env.VERCEL;
  return {
    backend: isServerless ? "tmp" : "disk",
    persistent: !isServerless,
    async list(q) {
      const res = await cachedFsStore.list(q);
      return { ...res, backend: isServerless ? "tmp" : "disk", persistent: !isServerless };
    },
    get: (id) => cachedFsStore.get(id),
    getFile: (id) => cachedFsStore.getFile(id),
    async publish(payload) {
      const res = await cachedFsStore.publish(payload);
      return { ...res, backend: isServerless ? "tmp" : "disk", persistent: !isServerless };
    },
    recordDownload: (id) => cachedFsStore.recordDownload(id),
    remove: (id) => cachedFsStore.remove(id),
  };
}

export function getSharedBooksBackend(dataDir) {
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) return createSupabaseBackend();
  if ((process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL) && (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN)) {
    return createUpstashBackend();
  }
  return getFsBackend(dataDir);
}

export async function handleSharedBooks(method, parts, q, bodyBuf, opts = {}) {
  const backend = getSharedBooksBackend(opts.dataDir);
  const json = (status, data) => ({
    status,
    type: "application/json",
    cache: "no-store",
    body: JSON.stringify(data),
    headers: { "Access-Control-Allow-Origin": "*" },
  });
  const parseBody = () => {
    try { return JSON.parse(bodyBuf ? bodyBuf.toString("utf8") : "{}"); }
    catch { throw new HttpError(400, "Invalid JSON body."); }
  };

  if (method === "GET" && parts.length === 1) return json(200, await backend.list(q));
  if (method === "GET" && parts.length === 2) return json(200, { book: await backend.get(parts[1]), backend: backend.backend, persistent: backend.persistent });
  if (method === "GET" && parts.length === 3 && parts[2] === "file") {
    const f = await backend.getFile(parts[1]);
    return {
      status: 200,
      type: f.type,
      cache: "public, max-age=300",
      body: f.body,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Disposition": `inline; filename="${String(f.fileName || "book").replace(/["\r\n]/g, "")}"`,
      },
    };
  }
  if (method === "POST" && parts.length === 1) return json(201, await backend.publish(parseBody()));
  if (method === "POST" && parts.length === 3 && parts[2] === "download") return json(200, await backend.recordDownload(parts[1]));
  if (method === "DELETE" && parts.length === 2) return json(200, await backend.remove(parts[1]));
  throw new HttpError(404, "Unknown shared-books route.");
}
