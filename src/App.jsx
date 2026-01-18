import React, { useEffect, useMemo, useState } from "react";
import "./styles.css";
import Sidebar from "./components/Sidebar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import MyBooks from "./pages/MyBooks.jsx";
import AddBook from "./pages/AddBook.jsx";
import ForYou from "./pages/ForYou.jsx";
import GiftIntro from "./pages/GiftIntro.jsx";

import {
  loadBooks,
  saveBooksCache,
  syncBooks,
  uid,
  upsertBookRemote,
  deleteBookRemote,
} from "./lib/storage.js";

const INTRO_KEY = "chrissy_sunflower_intro_seen_v1";

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [books, setBooks] = useState(() => loadBooks()); // instant cache
  const [editing, setEditing] = useState(null);

  const [showIntro, setShowIntro] = useState(() => {
    try {
      return localStorage.getItem(INTRO_KEY) !== "yes";
    } catch {
      return true;
    }
  });

  // Pull from Netlify Blobs (when deployed) after initial cache load
  useEffect(() => {
    syncBooks()
      .then((serverBooks) => setBooks(serverBooks))
      .catch(() => {
        // Local dev without Netlify functions is fine; cache still works.
      });
  }, []);

  // Keep cache synced for instant load next time
  useEffect(() => {
    saveBooksCache(books);
  }, [books]);

  const stats = useMemo(() => {
    const read = books.filter((b) => b.status === "Read").length;
    const reading = books.filter((b) => b.status === "Reading").length;
    const want = books.filter((b) => b.status === "Want").length;
    const rated = books.filter((b) => typeof b.rating === "number");
    const avg = rated.length
      ? rated.reduce((a, b) => a + b.rating, 0) / rated.length
      : 0;
    return { read, reading, want, avg: Math.round(avg * 10) / 10 };
  }, [books]);

  function go(p) {
    setPage(p);
    if (p === "add") setEditing(null);
  }

  async function addOrSaveBook(data) {
    const now = new Date().toISOString();

    if (editing) {
      const updated = { ...editing, ...data, updatedAt: now };
      // Optimistic UI
      setBooks((prev) => prev.map((b) => (b.id === editing.id ? updated : b)));
      setEditing(null);
      setPage("mybooks");

      // Remote persist
      try {
        const serverBooks = await upsertBookRemote(updated);
        setBooks(serverBooks);
      } catch {
        // If remote fails, local cache still holds your edit.
      }
      return;
    }

    const book = {
      id: uid(),
      ...data,
      createdAt: now,
      updatedAt: now,
    };

    // Optimistic UI
    setBooks((prev) => [book, ...prev]);
    setPage("mybooks");

    // Remote persist
    try {
      const serverBooks = await upsertBookRemote(book);
      setBooks(serverBooks);
    } catch {
      // If remote fails, local cache still holds your new book.
    }
  }

  async function updateBook(id, patch) {
    const now = new Date().toISOString();

    let updatedBook = null;

    // Optimistic UI
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        updatedBook = { ...b, ...patch, updatedAt: now };
        return updatedBook;
      })
    );

    // Remote persist best-effort
    if (updatedBook) {
      try {
        const serverBooks = await upsertBookRemote(updatedBook);
        setBooks(serverBooks);
      } catch {}
    }
  }

  async function deleteBook(id) {
    const ok = confirm("Delete this book?");
    if (!ok) return;

    // Optimistic UI
    setBooks((prev) => prev.filter((b) => b.id !== id));

    // Remote persist
    try {
      const serverBooks = await deleteBookRemote(id);
      setBooks(serverBooks);
    } catch {}
  }

  function editBook(book) {
    setEditing(book);
    setPage("add");
  }

  function finishIntro() {
    try {
      localStorage.setItem(INTRO_KEY, "yes");
    } catch {}
    setShowIntro(false);
  }

  // Replay intro: Shift+I
  useEffect(() => {
    function onKey(e) {
      if (e.shiftKey && (e.key === "I" || e.key === "i")) setShowIntro(true);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (showIntro) return <GiftIntro onFinish={finishIntro} />;

  return (
    <div className="layout">
      <Sidebar page={page} setPage={go} />

      <div className="content">
        {page === "dashboard" && <Dashboard books={books} go={go} />}

        {page === "mybooks" && (
          <MyBooks
            books={books}
            updateBook={updateBook}
            deleteBook={deleteBook}
            editBook={editBook}
          />
        )}

        {page === "add" && (
          <AddBook
            onAddOrSave={addOrSaveBook}
            editing={editing}
            cancelEdit={() => {
              setEditing(null);
              setPage("mybooks");
            }}
          />
        )}

        {page === "foryou" && <ForYou books={books} stats={stats} />}
      </div>
    </div>
  );
}
