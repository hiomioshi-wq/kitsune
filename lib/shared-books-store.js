// Persistent site-wide shared books catalog stored in data/shared-books.json
// with book files stored under data/shared-books/.
import fsp from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { HttpError } from "./core.js";

const VALID_FORMATS = new Set(["epub", "pdf", "txt", "md", "cbz", "zip"]);
const MAX_FILE_BYTES = 12 * 1024 * 1024; // 12 MB per shared book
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

export class SharedBooksStore {
  constructor(indexPath, filesDir) {
    this.indexPath = indexPath;
    this.filesDir = filesDir;
    this.data = { books: [] };
    this._loaded = false;
  }

  async load() {
    if (this._loaded) return this.data;
    if (this._loadPromise) return this._loadPromise;
    this._loadPromise = (async () => {
      try {
        const raw = await fsp.readFile(this.indexPath, "utf8");
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.books)) {
          this.data = { books: parsed.books };
        }
      } catch {
        this.data = { books: [] };
      }
      this._loaded = true;
      return this.data;
    })();
    return this._loadPromise;
  }

  async save() {
    const run = async () => {
      await fsp.mkdir(path.dirname(this.indexPath), { recursive: true });
      const tmp = `${this.indexPath}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`;
      await fsp.writeFile(tmp, JSON.stringify(this.data, null, 2), "utf8");
      await fsp.rename(tmp, this.indexPath);
    };
    this._saveQueue = (this._saveQueue || Promise.resolve()).then(run, run);
    return this._saveQueue;
  }

  async list(q = {}) {
    await this.load();
    let books = this.data.books.slice();
    const term = String(q.q || "").trim().toLowerCase();
    if (term) {
      books = books.filter((b) =>
        `${b.title} ${b.author} ${b.description} ${b.sharedBy} ${(b.tags || []).join(" ")}`.toLowerCase().includes(term)
      );
    }
    const fmt = String(q.format || "").trim().toLowerCase();
    if (fmt && VALID_FORMATS.has(fmt)) {
      books = books.filter((b) => b.format === fmt);
    }
    books.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return { books, total: books.length };
  }

  async get(id) {
    await this.load();
    const cleanId = String(id || "").trim();
    const book = this.data.books.find((b) => b.id === cleanId);
    if (!book) throw new HttpError(404, "Shared book not found.");
    return book;
  }

  async getFile(id) {
    const book = await this.get(id);
    const filePath = path.join(this.filesDir, `${book.id}.${book.format}`);
    const resolved = path.resolve(filePath);
    if (!resolved.startsWith(path.resolve(this.filesDir) + path.sep)) {
      throw new HttpError(403, "Invalid file path.");
    }
    try {
      const body = await fsp.readFile(resolved);
      return {
        body,
        type: FORMAT_MIME[book.format] || "application/octet-stream",
        fileName: book.fileName || `${book.title}.${book.format}`,
      };
    } catch {
      throw new HttpError(404, "Book file is no longer available on the server.");
    }
  }

  async publish(payload) {
    await this.load();
    if (!payload || typeof payload !== "object") {
      throw new HttpError(400, "Invalid book payload.");
    }
    if (payload.tier !== "premium") {
      throw new HttpError(403, "Kitsune Premium is required to share books site-wide.");
    }

    const title = String(payload.title || "").trim().slice(0, 140);
    if (title.length < 2) {
      throw new HttpError(400, "Book title must be at least 2 characters.");
    }
    const author = String(payload.author || "").trim().slice(0, 100) || "Unknown author";
    const description = String(payload.description || "").trim().slice(0, 1200);
    const sharedBy = String(payload.sharedBy || "Premium Member").trim().slice(0, 60) || "Premium Member";
    const tags = Array.isArray(payload.tags)
      ? payload.tags.map((t) => String(t).trim().slice(0, 32)).filter(Boolean).slice(0, 8)
      : String(payload.tags || "")
          .split(",")
          .map((t) => t.trim().slice(0, 32))
          .filter(Boolean)
          .slice(0, 8);

    const ext = safeExt(payload.format, payload.fileName);
    if (!ext) {
      throw new HttpError(400, "Format must be EPUB, PDF, TXT, MD, CBZ, or ZIP.");
    }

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
    if (fileBuf.length > MAX_FILE_BYTES) {
      throw new HttpError(413, "Shared book exceeds the 12 MB limit.");
    }

    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28) || "book";
    const id = `sb-${slug}-${crypto.randomBytes(4).toString("hex")}`;
    const safeName = String(payload.fileName || `${slug}.${ext}`)
      .replace(/[/\\?%*:|"<>`\r\n]/g, "_")
      .slice(0, 120);

    await fsp.mkdir(this.filesDir, { recursive: true });
    await fsp.writeFile(path.join(this.filesDir, `${id}.${ext}`), fileBuf);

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

    this.data.books.unshift(record);
    await this.save();
    return { book: record };
  }

  async recordDownload(id) {
    await this.load();
    const book = await this.get(id);
    book.downloads = (book.downloads || 0) + 1;
    await this.save();
    return { id: book.id, downloads: book.downloads };
  }

  async remove(id) {
    await this.load();
    const cleanId = String(id || "").trim();
    const idx = this.data.books.findIndex((b) => b.id === cleanId);
    if (idx < 0) throw new HttpError(404, "Shared book not found.");
    const [removed] = this.data.books.splice(idx, 1);
    await this.save();
    try {
      await fsp.unlink(path.join(this.filesDir, `${removed.id}.${removed.format}`));
    } catch {}
    return { ok: true, id: cleanId };
  }
}
