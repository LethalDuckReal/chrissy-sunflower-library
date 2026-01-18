import { json, isOptions } from "./_cors.js";
import { getBooksStore } from "./_store.js";

export async function handler(event) {
  if (isOptions(event)) return json(200, { ok: true });

  try {
    const store = await getBooksStore();
    const raw = await store.get("books", { type: "json" });
    const books = Array.isArray(raw) ? raw : [];
    return json(200, { ok: true, books });
  } catch (err) {
    return json(500, { ok: false, error: "Failed to load books." });
  }
}
