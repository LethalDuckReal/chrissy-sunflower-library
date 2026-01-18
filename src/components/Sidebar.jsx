import React from "react";

function NavBtn({ active, icon, label, onClick }) {
  return (
    <button className={active ? "active" : ""} onClick={onClick}>
      <span style={{ width: 18, display: "inline-grid", placeItems: "center" }}>{icon}</span>
      {label}
    </button>
  );
}

export default function Sidebar({ page, setPage }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="logo">🌻</div>
        <div>
          <h1>Sunflower Lib</h1>
          <p>For Chrissy</p>
        </div>
      </div>

      <nav className="nav">
        <NavBtn active={page === "dashboard"} icon="🏠" label="Dashboard" onClick={() => setPage("dashboard")} />
        <NavBtn active={page === "mybooks"} icon="📚" label="My Books" onClick={() => setPage("mybooks")} />
        <NavBtn active={page === "add"} icon="➕" label="Add Book" onClick={() => setPage("add")} />
        <NavBtn active={page === "foryou"} icon="✨" label="Picked for You" onClick={() => setPage("foryou")} />
      </nav>

      <div style={{ marginTop: 18, padding: 12, borderRadius: 16, background: "rgba(255,255,255,.55)", color: "rgba(0,0,0,.70)", fontSize: 12 }}>
        <b>Tip:</b> Rate 3+ books and recommendations get way better 🌻
      </div>
    </aside>
  );
}
