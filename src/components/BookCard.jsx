import React from "react";

export default function BookCard({ book, onUpdate, onDelete, onEdit }) {
  return (
    <div className="card">
      <h3 className="bookTitle">{book.title}</h3>

      <p className="bookMeta">
        {book.author ? <>by <b>{book.author}</b> • </> : null}
        <span>{book.status}</span>
        {typeof book.rating === "number" ? <> • <b>{book.rating.toFixed(1)}★</b></> : null}
      </p>

      {book.notes ? <p className="bookMeta" style={{ marginTop: 10 }}>{book.notes}</p> : null}

      <div className="pills">
        {(book.genres || []).slice(0, 6).map((g) => (
          <span className="pill" key={g}>{g}</span>
        ))}
      </div>

      <div className="controls">
        <button className="controlBtn" onClick={() => onEdit(book)}>Edit</button>
        <button className="controlBtn danger" onClick={() => onDelete(book.id)}>Delete</button>

        <select
          className="select"
          value={book.status}
          onChange={(e) => onUpdate(book.id, { status: e.target.value })}
        >
          <option value="Want">Want to Read</option>
          <option value="Reading">Reading</option>
          <option value="Read">Read</option>
        </select>

        <input
          className="input"
          style={{ maxWidth: 140 }}
          type="number"
          min="1"
          max="5"
          step="0.5"
          value={book.rating ?? ""}
          placeholder="Rating"
          onChange={(e) => {
            const v = e.target.value === "" ? null : Number(e.target.value);
            onUpdate(book.id, { rating: Number.isFinite(v) ? v : null });
          }}
        />
      </div>
    </div>
  );
}
