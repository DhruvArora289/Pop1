export default function Stat({ label, value, sub, color = "#0f2744" }) {
  return (
    <div style={{
      background: "#fff", borderRadius: 14, padding: "22px 24px",
      boxShadow: "0 2px 12px rgba(0,0,0,0.07)", flex: 1, minWidth: 140,
    }}>
      <div style={{ fontSize: 28, fontWeight: 800, color, fontFamily: "'Sora', sans-serif" }}>
        {value}
      </div>
      <div style={{ fontSize: 13, color: "#555", marginTop: 4, fontWeight: 500 }}>
        {label}
      </div>
      {sub && (
        <div style={{ fontSize: 11, color: "#10b981", marginTop: 2, fontWeight: 600 }}>
          {sub}
        </div>
      )}
    </div>
  );
}
