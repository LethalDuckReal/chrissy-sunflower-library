import React, { useMemo } from "react";
import StatCard from "../components/StatCard.jsx";

export default function Dashboard({ books, go }) {
  const stats = useMemo(() => {
    const read = books.filter((b) => b.status === "Read").length;
    const reading = books.filter((b) => b.status === "Reading").length;
    const want = books.filter((b) => b.status === "Want").length;

    const rated = books.filter((b) => typeof b.rating === "number");
    const avg = rated.length
      ? rated.reduce((sum, b) => sum + b.rating, 0) / rated.length
      : 0;

    return { read, reading, want, avg: Math.round(avg * 10) / 10 };
  }, [books]);

  const recent = useMemo(() => {
    return [...books]
      .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""))
      .slice(0, 4);
  }, [books]);

  return (
    <>
      <div className="header">
        <div>
          <h2>Welcome back, Chrissy 🌻</h2>
          <p>Your library is growing beautifully.</p>
        </div>

        <button className="btn primary" onClick={() => go("foryou")}>
          🌻 Pick My Next Read
        </button>
      </div>

      {/* Stat cards */}
      <div className="stats">
        <StatCard title="Books Read" value={stats.read} badge="Completed" />
        <StatCard title="In Progress" value={stats.reading} badge="Reading" />
        <StatCard title="Want to Read" value={stats.want} badge="Wishlist" />
        <StatCard
          title="Avg Rating"
          value={stats.avg ? `${stats.avg}★` : "—"}
          badge="Taste"
          highlight
        />
      </div>

      {/* Main dashboard area */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.6fr 1fr",
          gap: 16,
          marginTop: 16,
        }}
      >
        {/* Recent books */}
        <div className="card">
          <div className="statTop">
            <div style={{ fontWeight: 900 }}>Recent Books</div>
            <button className="btn ghost" onClick={() => go("mybooks")}>
              View All
            </button>
          </div>

          <div className="hr"></div>

          {recent.length === 0 ? (
            <p className="smallMuted">
              No books yet. Click <b>Add Book</b> to start Chrissy’s shelf 🌻
            </p>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {recent.map((b) => (
                <div
                  key={b.id}
                  style={{
                    padding: 12,
                    borderRadius: 14,
                    background: "rgba(255,183,3,.08)",
                    border: "1px solid rgba(255,183,3,.15)",
                  }}
                >
                  <div style={{ fontWeight: 900 }}>{b.title}</div>
                  <div className="smallMuted">
                    {b.author ? `by ${b.author} • ` : ""}
                    {b.status}
                    {typeof b.rating === "number" ? ` • ${b.rating}★` : ""}
                  </div>
                  {b.notes ? (
                    <div className="smallMuted" style={{ marginTop: 6 }}>
                      “{b.notes}”
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sunflower moment */}
        <div className="card soft">
          <div style={{ fontWeight: 900, marginBottom: 8 }}>
            Sunflower Moment 🌻
          </div>
          <p className="smallMuted" style={{ marginTop: 0 }}>
            Add a few ratings and the “Picked for You” page will start recommending
            books that match Chrissy’s vibe.
          </p>

          <div className="actionsRow" style={{ marginTop: 12 }}>
            <button className="btn primary" onClick={() => go("add")}>
              ➕ Add a Book
            </button>
            <button className="btn" onClick={() => go("foryou")}>
              ✨ Go to Picks
            </button>
          </div>

          <div className="hr"></div>

          <div className="smallMuted">
            <b>Goal:</b> Rate 3+ books to unlock accurate recommendations.
          </div>
        </div>
      </div>
    </>
  );
}
