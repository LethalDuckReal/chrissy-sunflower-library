import React, { useEffect, useMemo, useState } from "react";

export default function AddBook({ onAddOrSave, editing, cancelEdit }) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [genres, setGenres] = useState("");
  const [status, setStatus] = useState("Want");
  const [rating, setRating] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!editing) return;
    setTitle(editing.title || "");
    setAuthor(editing.author || "");
    setGenres((editing.genres || []).join(", "));
    setStatus(editing.status || "Want");
    setRating(typeof editing.rating === "number" ? String(editing.rating) : "");
    setNotes(editing.notes || "");
  }, [editing]);

  const genreList = useMemo(() => {
    return genres.split(",").map(s => s.trim()).filter(Boolean);
  }, [genres]);

  function submit(e) {
    e.preventDefault();
    if (!title.trim()) return alert("Title is required.");

    const r = rating === "" ? null : Number(rating);
    if (r !== null && (!Number.isFinite(r) || r < 1 || r > 5)) {
      return alert("Rating must be 1–5 (or blank).");
    }

    onAddOrSave({
      title: title.trim(),
      author: author.trim(),
      genres: genreList,
      status,
      rating: r,
      notes: notes.trim(),
    });
  }

  return (
    <>
      <div className="header">
        <div>
          <h2>{editing ? "Edit Book" : "Add a Book"} 🌻</h2>
          <p>{editing ? "Update details for this book." : "Log a new book into Chrissy’s library."}</p>
        </div>
      </div>

      <form className="card" onSubmit={submit} style={{ maxWidth: 900 }}>
        <div className="row">
          <div>
            <div className="statTitle">Title *</div>
            <input className="input" value={title} onChange={(e)=>setTitle(e.target.value)} />
          </div>
          <div>
            <div className="statTitle">Author</div>
            <input className="input" value={author} onChange={(e)=>setAuthor(e.target.value)} />
          </div>
        </div>

        <div className="row" style={{ marginTop: 12 }}>
          <div>
            <div className="statTitle">Genres (comma-separated)</div>
            <input className="input" placeholder="Romance, Fantasy, Thriller" value={genres} onChange={(e)=>setGenres(e.target.value)} />
          </div>
          <div>
            <div className="statTitle">Status</div>
            <select className="select" value={status} onChange={(e)=>setStatus(e.target.value)}>
              <option value="Want">Want to Read</option>
              <option value="Reading">Reading</option>
              <option value="Read">Read</option>
            </select>
          </div>
        </div>

        <div className="row" style={{ marginTop: 12 }}>
          <div>
            <div className="statTitle">Rating (1–5, optional)</div>
            <input className="input" type="number" min="1" max="5" step="0.5" value={rating} onChange={(e)=>setRating(e.target.value)} />
          </div>
          <div />
        </div>

        <div style={{ marginTop: 12 }}>
          <div className="statTitle">Notes</div>
          <textarea className="textarea" value={notes} onChange={(e)=>setNotes(e.target.value)} placeholder="What did she like? Vibes? Favorite characters?" />
        </div>

        <div className="actionsRow" style={{ marginTop: 16 }}>
          <button className="btn primary" type="submit">
            🌻 {editing ? "Save Changes" : "Add to Library"}
          </button>
          {editing ? (
            <button className="btn" type="button" onClick={cancelEdit}>
              Cancel
            </button>
          ) : null}
        </div>
      </form>
    </>
  );
}
