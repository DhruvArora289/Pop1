import Stat  from "../components/Stat";
import Badge from "../components/Badge";
import { STATUS_COLORS } from "../constants";

export default function Dashboard({ calls, reps }) {
  const total    = calls.length;
  const won      = calls.filter((c) => c.status === "Closed Won").length;
  const winRate  = total ? Math.round((won / total) * 100) : 0;

  const repStats = reps
    .map((r) => ({
      name:      r.name,
      total:     calls.filter((c) => c.rep === r.name).length,
      won:       calls.filter((c) => c.rep === r.name && c.status === "Closed Won").length,
      scheduled: calls.filter((c) => c.rep === r.name && c.status === "Scheduled").length,
    }))
    .sort((a, b) => b.total - a.total);

  const recentCalls = [...calls].slice(-5).reverse();

  return (
    <div style={{ padding: "28px 32px" }}>
      <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800, color: "#0f2744", fontFamily: "'Sora', sans-serif" }}>
        Dashboard
      </h1>
      <p style={{ margin: "0 0 24px", color: "#6b7280", fontSize: 14 }}>
        GTM team performance overview — March 2026
      </p>

      {/* Stats row */}
      <div style={{ display: "flex", gap: 16, marginBottom: 28, flexWrap: "wrap" }}>
        <Stat label="Total Calls"  value={total} sub="All time" />
        <Stat label="Scheduled"    value={calls.filter((c) => c.status === "Scheduled").length} sub="Upcoming" color="#1565c0" />
        <Stat label="Closed Won"   value={won}   sub={`${winRate}% win rate`} color="#10b981" />
        <Stat label="Closed Lost"  value={calls.filter((c) => c.status === "Closed Lost").length} color="#ef4444" />
        <Stat label="No Shows"     value={calls.filter((c) => c.status === "No Show").length}     color="#9333ea" />
      </div>

      {/* Rep table + Recent activity */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "#0f2744", fontFamily: "'Sora', sans-serif" }}>
            Rep Performance
          </h3>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #f3f4f6" }}>
                {["Rep", "Total", "Won", "Scheduled"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "6px 8px", color: "#9ca3af", fontWeight: 600, fontSize: 12 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {repStats.map((r, i) => (
                <tr key={r.name} style={{ borderBottom: "1px solid #f9fafb", background: i % 2 === 0 ? "#fff" : "#fafafa" }}>
                  <td style={{ padding: "10px 8px", fontWeight: 600 }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <span style={{ width: 28, height: 28, borderRadius: "50%", background: "#0f2744", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>
                        {r.name.split(" ").map((n) => n[0]).join("")}
                      </span>
                      {r.name}
                    </span>
                  </td>
                  <td style={{ padding: "10px 8px" }}>{r.total}</td>
                  <td style={{ padding: "10px 8px", color: "#10b981", fontWeight: 700 }}>{r.won}</td>
                  <td style={{ padding: "10px 8px", color: "#1565c0", fontWeight: 700 }}>{r.scheduled}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "#0f2744", fontFamily: "'Sora', sans-serif" }}>
            Recent Activity
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {recentCalls.map((c) => (
              <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", borderRadius: 10, background: "#f9fafb", border: "1px solid #f3f4f6" }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>
                    {c.client} <span style={{ color: "#9ca3af", fontWeight: 400 }}>· {c.company}</span>
                  </div>
                  <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>{c.type} · {c.rep}</div>
                </div>
                <Badge status={c.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Status breakdown */}
      <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginTop: 20 }}>
        <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "#0f2744", fontFamily: "'Sora', sans-serif" }}>
          Status Breakdown
        </h3>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {Object.entries(STATUS_COLORS).map(([status, c]) => {
            const count = calls.filter((x) => x.status === status).length;
            return (
              <div key={status} style={{ flex: 1, minWidth: 110, background: c.bg, borderRadius: 10, padding: "14px 16px", border: `1px solid ${c.border}` }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: c.text, fontFamily: "'Sora', sans-serif" }}>{count}</div>
                <div style={{ fontSize: 12, color: c.text, fontWeight: 600, marginTop: 2 }}>{status}</div>
                <div style={{ fontSize: 11, color: c.text, opacity: 0.7 }}>{total ? Math.round((count / total) * 100) : 0}%</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
