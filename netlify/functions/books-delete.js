import { json, isOptions } from "./_cors.js";
import { getBooksStore } from "./_store.js";

export async function handler(event) {
  if (isOptions(event)) return json(200, { ok: true });
  if (event.httpMethod !== "POST") return json(405, { ok: false, error: "POST only" });

  try {
    const payload = JSON.parse(event.body || "{}");
    const id = payload.id;
    if (!id) return json(400, { ok: false, error: "Missing id" });

    const store = await getBooksStore();
    const existing = (await store.get("books", { type: "json" })) || [];
    const books = Array.isArray(existing) ? existing : [];

    const next = books.filter((b) => b.id !== id);
    await store.set("books", next);

    return json(200, { ok: true, books: next });
  } catch (err) {
    return json(500, { ok: false, error: "Failed to delete book." });
  }
}
