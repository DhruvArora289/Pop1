export default function Navbar({ user, tab, tabs, onTabChange, onSignOut, loading, dbError }) {
  const isAdmin = user?.role === "admin";

  return (
    <div style={{
      background: "#0f2744", padding: "0 24px",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      height: 56, position: "sticky", top: 0, zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{
        background: "#fff", color: "#0f2744", fontFamily: "'Sora', sans-serif",
        fontWeight: 800, fontSize: 16, padding: "4px 12px", borderRadius: 8,
      }}>
        pop<span style={{ color: "#10b981" }}>1</span>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4 }}>
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => onTabChange(t)}
            style={{
              background: tab === t ? "rgba(255,255,255,0.12)" : "none",
              border: tab === t ? "1px solid rgba(255,255,255,0.2)" : "1px solid transparent",
              color: t === "Admin Panel"
                ? (tab === t ? "#fbbf24" : "rgba(251,191,36,0.75)")
                : (tab === t ? "#fff" : "rgba(255,255,255,0.65)"),
              padding: "6px 13px", borderRadius: 8, cursor: "pointer",
              fontSize: 13, fontWeight: tab === t ? 700 : 500,
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            {t === "Admin Panel" ? "👑 Admin" : t}
          </button>
        ))}
      </div>

      {/* Right side */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {dbError && (
          <span style={{ background: "#fce4ec", color: "#b71c1c", borderRadius: 6, padding: "3px 10px", fontSize: 11, fontWeight: 700 }}>
            ⚠️ Local mode
          </span>
        )}
        {loading && (
          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>Loading...</span>
        )}
        <div style={{
          width: 32, height: 32, borderRadius: "50%",
          background: isAdmin ? "#fbbf24" : "#10b981",
          color: "#fff", display: "flex", alignItems: "center",
          justifyContent: "center", fontWeight: 700, fontSize: 12,
        }}>
          {user.initials}
        </div>
        <span style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>{user.name}</span>
        {isAdmin && (
          <span style={{ background: "#fbbf24", color: "#7c3a00", borderRadius: 4, padding: "1px 6px", fontSize: 10, fontWeight: 800 }}>
            ADMIN
          </span>
        )}
        <button
          onClick={onSignOut}
          style={{ background: "rgba(255,255,255,0.1)", border: "none", color: "rgba(255,255,255,0.7)", borderRadius: 6, padding: "5px 10px", cursor: "pointer", fontSize: 12 }}
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
