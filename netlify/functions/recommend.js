import { json, isOptions } from "./_cors.js";

export async function handler(event) {
  if (isOptions(event)) return json(200, { ok: true });
  if (event.httpMethod !== "POST") return json(405, { ok: false, error: "POST only" });

  try {
    const key = process.env.OPENAI_API_KEY;
    if (!key) return json(500, { ok: false, error: "Missing OPENAI_API_KEY env var." });

    const payload = JSON.parse(event.body || "{}");
    const books = Array.isArray(payload.books) ? payload.books : [];

    // Dynamic import so it works regardless of module mode
    const OpenAI = (await import("openai")).default;
    const client = new OpenAI({ apiKey: key });

    // Safe default; you can override in Netlify env
    const model = process.env.OPENAI_MODEL || "gpt-4o";

    // Build a compact taste profile
    const rated = books
      .filter((b) => typeof b.rating === "number" && b.title)
      .map((b) => ({
        title: b.title,
        author: b.author || "",
        rating: b.rating,
        status: b.status || "",
        genres: Array.isArray(b.genres) ? b.genres : [],
        notes: (b.notes || "").slice(0, 240),
      }))
      .slice(0, 40);

    const input = [
      {
        role: "system",
        content:
          "You recommend books. Be warm, upbeat, and sunflower-themed. Output STRICT JSON only, no markdown.",
      },
      {
        role: "user",
        content: JSON.stringify({
          nickname: "Chrissy",
          goal:
            "Recommend 5 books with reasons based on the user's ratings/genres/notes. Include a short 'why' that references their past likes. Avoid spoilers.",
          schema: {
            taste_profile: "1-2 sentences",
            recommendations: [
              {
                title: "string",
                author: "string",
                genre: "string",
                mood_tags: ["string"],
                why: "string",
                because_you_liked: ["string"],
              },
            ],
          },
          rated_books: rated,
        }),
      },
    ];

    // Responses API is the primary API in the OpenAI JS SDK. :contentReference[oaicite:4]{index=4}
    const resp = await client.responses.create({
      model,
      input,
    });

    // JS SDK provides output_text; we want JSON, so parse it:
    const text = resp.output_text || "";
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      // fallback: return raw text if model didn't comply
      return json(200, { ok: true, raw: text });
    }

    return json(200, { ok: true, data });
  } catch (err) {
    return json(500, { ok: false, error: "Recommendation failed." });
  }
}
