import { STATUS_COLORS } from "../constants";

export default function Badge({ status }) {
  const c = STATUS_COLORS[status] || { bg: "#f5f5f5", text: "#555", border: "#ddd" };
  return (
    <span style={{
      background: c.bg, color: c.text, border: `1px solid ${c.border}`,
      borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 700,
      letterSpacing: "0.04em", textTransform: "uppercase", whiteSpace: "nowrap",
    }}>
      {status}
    </span>
  );
}
