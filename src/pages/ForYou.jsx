import React, { useMemo, useState } from "react";
import { apiRecommend } from "../lib/api.js";

export default function ForYou({ books }) {
  const ratedCount = useMemo(
    () => books.filter((b) => typeof b.rating === "number").length,
    [books]
  );

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function generate() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await apiRecommend(books);

      if (res.ok && res.data) {
        // expected strict JSON payload
        setResult(res.data);
      } else if (res.ok && res.raw) {
        // model didn't return JSON, show raw
        setResult({
          taste_profile: "The model returned non-JSON output this time.",
          recommendations: [],
          raw: res.raw,
        });
      } else {
        setError(res.error || "Failed to generate recommendations.");
      }
    } catch (e) {
      setError("Network error. Try again in a moment.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="header">
        <div>
          <h2>Picked for You 🌻</h2>
          <p>Personalized recommendations based on Chrissy’s ratings and notes.</p>
        </div>
      </div>

      <div className="card soft" style={{ maxWidth: 980 }}>
        {ratedCount < 3 ? (
          <>
            <b>Almost there.</b>
            <p className="smallMuted">
              Add and rate at least <b>3 books</b> so recommendations can be accurate.
            </p>
          </>
        ) : (
          <>
            <b>Ready.</b>
            <p className="smallMuted">
              You have {ratedCount} rated books. Click to generate recommendations 🌻
            </p>
          </>
        )}

        <div className="actionsRow">
          <button
            className="btn primary"
            onClick={generate}
            disabled={loading || ratedCount < 1}
            title={ratedCount < 1 ? "Rate at least 1 book first" : "Generate picks"}
          >
            {loading ? "Picking…" : "🌻 Generate Picks"}
          </button>
        </div>

        {error ? (
          <>
            <div className="hr"></div>
            <div style={{ fontWeight: 900 }}>Error</div>
            <p className="smallMuted">{error}</p>
          </>
        ) : null}

        {result ? (
          <>
            <div className="hr"></div>

            <div style={{ fontWeight: 900 }}>Taste profile</div>
            <p className="smallMuted">
              {result.taste_profile || result.profileSummary || "—"}
            </p>

            <div className="hr"></div>

            <div style={{ fontWeight: 900, marginBottom: 8 }}>
              Recommendations
            </div>

            {Array.isArray(result.recommendations) && result.recommendations.length ? (
              result.recommendations.map((r, i) => (
                <div
                  key={i}
                  style={{
                    padding: 12,
                    borderRadius: 14,
                    background: "rgba(255,183,3,.08)",
                    border: "1px solid rgba(255,183,3,.15)",
                    marginBottom: 10,
                  }}
                >
                  <div style={{ fontWeight: 900 }}>
                    {r.title || "Untitled"}
                  </div>
                  <div className="smallMuted">
                    {(r.author || "Unknown author")} • {(r.genre || "Genre")}
                  </div>

                  {r.mood_tags?.length ? (
                    <div className="smallMuted" style={{ marginTop: 6 }}>
                      <b>Mood:</b> {r.mood_tags.join(", ")}
                    </div>
                  ) : null}

                  {r.why ? (
                    <div className="smallMuted" style={{ marginTop: 6 }}>
                      {r.why}
                    </div>
                  ) : null}

                  {r.because_you_liked?.length ? (
                    <div className="smallMuted" style={{ marginTop: 6 }}>
                      <b>Because you liked:</b> {r.because_you_liked.join(", ")}
                    </div>
                  ) : null}
                </div>
              ))
            ) : (
              <p className="smallMuted">
                No recommendations returned. Try adding a few more rated books.
              </p>
            )}

            {result.raw ? (
              <>
                <div className="hr"></div>
                <div style={{ fontWeight: 900 }}>Raw output</div>
                <pre
                  style={{
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    background: "rgba(0,0,0,.04)",
                    padding: 12,
                    borderRadius: 14,
                    overflow: "auto",
                  }}
                >
                  {result.raw}
                </pre>
              </>
            ) : null}
          </>
        ) : null}
      </div>
    </>
  );
}
