import { apiDeleteBook, apiGetBooks, apiUpsertBook } from "./api.js";

const KEY = "chrissy_sunflower_books_cache_v1";

export function uid() {
  return crypto?.randomUUID?.() ?? String(Date.now() + Math.random());
}

// Load from cache instantly, then you can call syncBooks() to refresh from Blobs.
export function loadBooks() {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBooksCache(books) {
  localStorage.setItem(KEY, JSON.stringify(books));
}

// Pull from Netlify Blobs
export async function syncBooks() {
  const res = await apiGetBooks();
  if (!res.ok) throw new Error(res.error || "sync failed");
  saveBooksCache(res.books);
  return res.books;
}

export async function upsertBookRemote(book) {
  const res = await apiUpsertBook(book);
  if (!res.ok) throw new Error(res.error || "save failed");
  saveBooksCache(res.books);
  return res.books;
}

export async function deleteBookRemote(id) {
  const res = await apiDeleteBook(id);
  if (!res.ok) throw new Error(res.error || "delete failed");
  saveBooksCache(res.books);
  return res.books;
}
