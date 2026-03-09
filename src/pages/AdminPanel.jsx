export default function AdminPanel({ calls, reps }) {
  const total   = calls.length;
  const winRate = total ? Math.round((calls.filter((c) => c.status === "Closed Won").length / total) * 100) : 0;

  const stats = [
    ["Total Reps",    reps.length],
    ["Total Calls",   total],
    ["USA Calls",     calls.filter((c) => c.region === "USA").length],
    ["Canada Calls",  calls.filter((c) => c.region === "Canada").length],
    ["Win Rate",      `${winRate}%`],
  ];

  return (
    <div style={{ padding: "28px 32px" }}>
      <h1 style={{ margin: "0 0 6px", fontSize: 26, fontWeight: 800, color: "#0f2744", fontFamily: "'Sora', sans-serif" }}>Admin Panel</h1>
      <p style={{ margin: "0 0 24px", color: "#6b7280", fontSize: 14 }}>System overview — visible to admins only</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "#0f2744" }}>System Stats</h3>
          {stats.map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f3f4f6", fontSize: 14 }}>
              <span style={{ color: "#6b7280" }}>{k}</span>
              <span style={{ fontWeight: 700, color: "#0f2744" }}>{v}</span>
            </div>
          ))}
        </div>

        <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "#0f2744" }}>All Reps</h3>
          {reps.map((r) => (
            <div key={r.name} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f3f4f6", fontSize: 14 }}>
              <span style={{ fontWeight: 600 }}>{r.name}</span>
              <span style={{ color: "#6b7280" }}>{r.role} · {r.region}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 20, background: "#fff8e1", borderRadius: 14, padding: 20, border: "1px solid #ffe082" }}>
        <div style={{ fontWeight: 700, color: "#f57f17", marginBottom: 8 }}>⚠️ Security Reminder</div>
        <div style={{ fontSize: 13, color: "#7c4700" }}>
          Before going live, replace the service key with your <b>anon/public</b> Supabase key
          and enable Row Level Security (RLS) on your Supabase tables.
        </div>
      </div>
    </div>
  );
}
