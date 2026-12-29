// Site-wide Shared Books client (Premium upload & sharing, everyone can read).
// Uses /api/shared-books on the Kitsune Node server, with graceful localStorage
// fallback when running static-only without the local API server.
import { importFiles } from "./importers.js";
import { getMembership, hasTier } from "./membership.js";

const LOCAL_KEY = "kitsune.sharedBooks.local.v1";
const MAX_LOCAL_BYTES = 1.5 * 1024 * 1024;
const MAX_FILE_BYTES = 12 * 1024 * 1024;
const VALID_EXTS = new Set(["epub", "pdf", "txt", "md", "cbz", "zip"]);

function readLocalBooks() {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalBooks(list) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const idx = result.indexOf(",");
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

function base64ToBlob(b64, mime = "application/octet-stream") {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

const MIME_MAP = {
  epub: "application/epub+zip",
  pdf: "application/pdf",
  txt: "text/plain;charset=utf-8",
  md: "text/markdown;charset=utf-8",
  cbz: "application/vnd.comicbook+zip",
  zip: "application/zip",
};

export function formatOfFile(fileName = "") {
  const m = String(fileName).toLowerCase().match(/\.([a-z0-9]+)$/);
  return m && VALID_EXTS.has(m[1]) ? m[1] : "";
}

export function shareLinkForBook(book) {
  const id = typeof book === "string" ? book : book?.id || "";
  return `${location.origin}${location.pathname}#shared/${encodeURIComponent(id)}`;
}

export async function listSharedBooks(query = "", format = "") {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  if (format.trim()) params.set("format", format.trim());
  const qs = params.toString();
  try {
    const res = await fetch(`/api/shared-books${qs ? `?${qs}` : ""}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.books)) {
        return {
          books: data.books,
          mode: "server",
          backend: data.backend || "disk",
          persistent: data.persistent !== false,
        };
      }
    }
  } catch {}
  // Fallback: local browser shelf
  let books = readLocalBooks().map(({ contentBase64, text, ...meta }) => meta);
  const term = query.trim().toLowerCase();
  if (term) {
    books = books.filter((b) =>
      `${b.title} ${b.author} ${b.description} ${b.sharedBy} ${(b.tags || []).join(" ")}`.toLowerCase().includes(term)
    );
  }
  if (format.trim()) {
    books = books.filter((b) => b.format === format.trim().toLowerCase());
  }
  books.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  return { books, mode: "local", backend: "local", persistent: false };
}

export async function publishSharedBook({
  title,
  author = "",
  description = "",
  tags = "",
  file = null,
  text = "",
  format = "",
  sharedBy = "Premium Member",
  sharedById = "",
}) {
  if (!hasTier("premium")) {
    throw new Error("Kitsune Premium is required to share books site-wide.");
  }
  const cleanTitle = String(title || "").trim();
  if (cleanTitle.length < 2) throw new Error("Enter a book title (at least 2 characters).");

  let ext = formatOfFile(file?.name) || String(format || "").toLowerCase().replace(/^\./, "");
  if (!file && text.trim()) {
    ext = ext === "md" ? "md" : "txt";
  }
  if (!VALID_EXTS.has(ext)) {
    throw new Error("Choose an EPUB, PDF, TXT, MD, CBZ, or ZIP file — or paste text.");
  }
  if (file && file.size > MAX_FILE_BYTES) {
    throw new Error("File is larger than the 12 MB shared-book limit.");
  }

  const fileName = file?.name || `${cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "book"}.${ext}`;
  const contentBase64 = file ? await fileToBase64(file) : undefined;
  const payload = {
    title: cleanTitle,
    author: String(author || "").trim(),
    description: String(description || "").trim(),
    tags: String(tags || "").split(",").map((t) => t.trim()).filter(Boolean),
    format: ext,
    fileName,
    contentBase64,
    text: !file ? String(text || "") : undefined,
    sharedBy: String(sharedBy || "Premium Member").trim(),
    sharedById: String(sharedById || "").trim(),
    tier: getMembership().tier,
  };

  try {
    const res = await fetch("/api/shared-books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      return { book: data.book, mode: "server" };
    }
    const errData = await res.json().catch(() => ({}));
    if (res.status >= 400 && res.status < 500 && res.status !== 404) {
      throw new Error(errData.error || `Upload failed (${res.status}).`);
    }
  } catch (err) {
    if (err.message && /required|limit|invalid|characters|empty|format|failed \(4/i.test(err.message)) {
      throw err;
    }
  }

  // Fallback for static-only hosts without Node API
  const rawSize = file ? file.size : new Blob([String(text || "")]).size;
  if (rawSize > MAX_LOCAL_BYTES) {
    throw new Error("Server upload API is unavailable here. For browser-only preview, share files under 1.5 MB.");
  }
  const localRecord = {
    id: `sb-local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    title: payload.title,
    author: payload.author || "Unknown author",
    description: payload.description,
    tags: payload.tags,
    format: ext,
    fileName,
    size: rawSize,
    sharedBy: payload.sharedBy,
    sharedById: payload.sharedById,
    tier: "premium",
    downloads: 0,
    createdAt: Date.now(),
    local: true,
    contentBase64,
    text: !file ? String(text || "") : undefined,
  };
  const all = readLocalBooks();
  all.unshift(localRecord);
  if (!writeLocalBooks(all)) {
    throw new Error("Browser storage is full. Try a smaller file.");
  }
  const { contentBase64: _b, text: _t, ...meta } = localRecord;
  return { book: meta, mode: "local" };
}

export async function addSharedBookToLibrary(book) {
  if (!book?.id) throw new Error("Missing shared book ID.");
  let fileObj = null;
  if (book.local) {
    const found = readLocalBooks().find((b) => b.id === book.id);
    if (!found) throw new Error("Local shared book not found.");
    const blob = found.contentBase64
      ? base64ToBlob(found.contentBase64, MIME_MAP[found.format] || "application/octet-stream")
      : new Blob([found.text || ""], { type: MIME_MAP[found.format] || "text/plain;charset=utf-8" });
    fileObj = new File([blob], found.fileName || `${found.title}.${found.format}`, { type: blob.type });
    found.downloads = (found.downloads || 0) + 1;
    writeLocalBooks(readLocalBooks().map((x) => (x.id === found.id ? found : x)));
  } else {
    const res = await fetch(`/api/shared-books/${encodeURIComponent(book.id)}/file`);
    if (!res.ok) throw new Error("Could not download this shared book.");
    const blob = await res.blob();
    fileObj = new File([blob], book.fileName || `${book.title}.${book.format}`, {
      type: MIME_MAP[book.format] || blob.type || "application/octet-stream",
    });
    fetch(`/api/shared-books/${encodeURIComponent(book.id)}/download`, { method: "POST" }).catch(() => {});
  }

  const { items, errors } = await importFiles([fileObj], {
    title: book.title,
    series: book.author || "",
    tags: [...(Array.isArray(book.tags) ? book.tags : []), "shared"],
  });
  if (!items.length) {
    throw new Error(errors[0] || "Could not import this book into your library.");
  }
  return items[0];
}

export async function removeSharedBook(book) {
  if (!book?.id) return;
  if (book.local) {
    writeLocalBooks(readLocalBooks().filter((b) => b.id !== book.id));
    return { ok: true };
  }
  const res = await fetch(`/api/shared-books/${encodeURIComponent(book.id)}`, { method: "DELETE" });
  if (!res.ok) {
    const d = await res.json().catch(() => ({}));
    throw new Error(d.error || "Could not remove shared book.");
  }
  return res.json();
}
