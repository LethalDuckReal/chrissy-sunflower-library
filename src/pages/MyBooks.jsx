import React, { useMemo, useState } from "react";
import BookCard from "../components/BookCard.jsx";

export default function MyBooks({ books, updateBook, deleteBook, editBook }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All");

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return books.filter(b => {
      const matchesQ =
        !qq ||
        b.title.toLowerCase().includes(qq) ||
        (b.author || "").toLowerCase().includes(qq) ||
        (b.genres || []).join(" ").toLowerCase().includes(qq);

      const matchesStatus = status === "All" || b.status === status;
      return matchesQ && matchesStatus;
    });
  }, [books, q, status]);

  return (
    <>
      <div className="header">
        <div>
          <h2>Chrissy’s Shelf</h2>
          <p>Search, filter, and manage your books.</p>
        </div>
      </div>

      <div className="actionsRow">
        <div className="filters">
          <input
            className="input"
            placeholder="Search title, author, genre…"
            value={q}
            onChange={(e)=>setQ(e.target.value)}
          />

          <select className="select" value={status} onChange={(e)=>setStatus(e.target.value)}>
            <option value="All">All</option>
            <option value="Want">Want to Read</option>
            <option value="Reading">Reading</option>
            <option value="Read">Read</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card soft">
          <b>No matches.</b>
          <p className="smallMuted">Try a different search, or add a new book 🌻</p>
        </div>
      ) : (
        <div className="booksList">
          {filtered.map(book => (
            <BookCard
              key={book.id}
              book={book}
              onUpdate={updateBook}
              onDelete={deleteBook}
              onEdit={editBook}
            />
          ))}
        </div>
      )}
    </>
  );
}
