import { json, isOptions } from "./_cors.js";
import { getBooksStore } from "./_store.js";

export async function handler(event) {
  if (isOptions(event)) return json(200, { ok: true });
  if (event.httpMethod !== "POST") return json(405, { ok: false, error: "POST only" });

  try {
    const payload = JSON.parse(event.body || "{}");
    const book = payload.book;

    if (!book || !book.id || !book.title) {
      return json(400, { ok: false, error: "Missing book.id or book.title" });
    }

    const store = await getBooksStore();
    const existing = (await store.get("books", { type: "json" })) || [];
    const books = Array.isArray(existing) ? existing : [];

    const now = new Date().toISOString();
    const idx = books.findIndex((b) => b.id === book.id);

    if (idx >= 0) {
      books[idx] = { ...books[idx], ...book, updatedAt: now };
    } else {
      books.unshift({ ...book, createdAt: now, updatedAt: now });
    }

    await store.set("books", books);

    return json(200, { ok: true, books });
  } catch (err) {
    return json(500, { ok: false, error: "Failed to save book." });
  }
}
