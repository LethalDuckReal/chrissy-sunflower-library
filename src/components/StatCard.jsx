import React from "react";

export default function StatCard({ title, value, badge, highlight }) {
  return (
    <div className={`card ${highlight ? "highlight" : "soft"}`}>
      <div className="statTop">
        <div className="statTitle">{title}</div>
        {badge ? <div className="badge">{badge}</div> : null}
      </div>

      <div className="statValue">{value}</div>
    </div>
  );
}
