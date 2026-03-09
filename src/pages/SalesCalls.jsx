import { useState } from "react";
import Badge from "../components/Badge";
import CallForm from "../components/CallForm";
import Modal from "../components/Modal";
import { STATUS_COLORS, TYPES, MEDIUMS, MEDIUM_ICON, btnPrimary, btnEdit, btnDanger } from "../constants";

function exportCSV(calls) {
  const headers = ["ID", "Round", "Client", "Company", "Region", "Rep", "Product", "Medium", "Type", "Status", "Date", "Time", "Tags"];
  const rows = calls.map((c) => [
    c.id, c.round, c.client, c.company, c.region, c.rep,
    c.product, c.medium, c.type, c.status, c.date, c.time,
    (c.tags || []).join("; "),
  ]);
  const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "pop1-sales-calls.csv";
  a.click();
}

const parseCallDate = (d) => { try { return new Date(d.replace(",", "")); } catch { return null; } };

// Reusable filter section with collapsible toggle
const Section = ({ title, children }) => {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ marginBottom: 18 }}>
      <button
        onClick={() => setOpen(!open)}
        style={{ width: "100%", display: "flex", justifyContent: "space-between", background: "none", border: "none", cursor: "pointer", padding: "6px 0", borderBottom: "1px solid #e5e7eb", marginBottom: 8 }}
      >
        <span style={{ fontSize: 12, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.08em" }}>{title}</span>
        <span style={{ color: "#9ca3af", fontSize: 12 }}>{open ? "▲" : "▼"}</span>
      </button>
      {open && children}
    </div>
  );
};

const Check = ({ label, count, arr, setArr, toggle }) => (
  <label style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0", cursor: "pointer", fontSize: 13 }}>
    <input type="checkbox" checked={arr.includes(label)} onChange={() => toggle(arr, setArr, label)} style={{ accentColor: "#0f2744" }} />
    <span style={{ flex: 1, color: "#374151" }}>{label}</span>
    {count !== undefined && <span style={{ color: "#9ca3af", fontSize: 12, fontWeight: 600 }}>{count}</span>}
  </label>
);

export default function SalesCalls({ calls, reps, user, onAdd, onEdit, onDelete }) {
  const isAdmin = user.role === "admin";

  // Filters
  const [filterFor,    setFilterFor]    = useState("All");
  const [filterRegion, setFilterRegion] = useState("All");
  const [filterStatus, setFilterStatus] = useState([]);
  const [filterType,   setFilterType]   = useState([]);
  const [filterMedium, setFilterMedium] = useState([]);
  const [dateFrom,     setDateFrom]     = useState("");
  const [dateTo,       setDateTo]       = useState("");
  const [search,       setSearch]       = useState("");

  // Modals
  const [showAdd,       setShowAdd]       = useState(false);
  const [editCall,      setEditCall]      = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const toggle = (arr, set, val) =>
    set(arr.includes(val) ? arr.filter((v) => v !== val) : [...arr, val]);

  const filtered = calls.filter((c) => {
    if (filterFor === "My" && c.rep !== user.name) return false;
    if (filterRegion !== "All" && c.region !== filterRegion) return false;
    if (filterStatus.length && !filterStatus.includes(c.status)) return false;
    if (filterType.length   && !filterType.includes(c.type))     return false;
    if (filterMedium.length && !filterMedium.includes(c.medium)) return false;
    if (dateFrom) { const d = parseCallDate(c.date); if (d && d < new Date(dateFrom)) return false; }
    if (dateTo)   { const d = parseCallDate(c.date); if (d && d > new Date(dateTo))   return false; }
    if (search && !c.client.toLowerCase().includes(search.toLowerCase()) &&
        !c.company.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div style={{ display: "flex", height: "calc(100vh - 56px)" }}>

      {/* ── FILTER SIDEBAR ── */}
      <div style={{ width: 228, flexShrink: 0, borderRight: "1px solid #e5e7eb", padding: "20px 16px", overflowY: "auto", background: "#fafafa" }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#0f2744", marginBottom: 14 }}>Filters</div>

        <Section title="Filter For">
          {["All", "My"].map((v) => (
            <label key={v} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0", cursor: "pointer", fontSize: 13 }}>
              <input type="radio" name="ff" checked={filterFor === v} onChange={() => setFilterFor(v)} style={{ accentColor: "#0f2744" }} />
              <span style={{ color: "#374151" }}>{v}</span>
            </label>
          ))}
        </Section>

        <Section title="By Region">
          {[["All", null], ["USA", calls.filter((c) => c.region === "USA").length], ["Canada", calls.filter((c) => c.region === "Canada").length]].map(([v, cnt]) => (
            <label key={v} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0", cursor: "pointer", fontSize: 13 }}>
              <input type="radio" name="reg" checked={filterRegion === v} onChange={() => setFilterRegion(v)} style={{ accentColor: "#0f2744" }} />
              <span style={{ flex: 1, color: "#374151" }}>{v}</span>
              {cnt !== null && <span style={{ color: "#9ca3af", fontSize: 12, fontWeight: 600 }}>{cnt}</span>}
            </label>
          ))}
        </Section>

        <Section title="Status">
          <div style={{ fontSize: 12, color: "#10b981", fontWeight: 700, marginBottom: 6 }}>Total: {filtered.length}</div>
          {Object.keys(STATUS_COLORS).map((s) => (
            <Check key={s} label={s} count={calls.filter((c) => c.status === s).length} arr={filterStatus} setArr={setFilterStatus} toggle={toggle} />
          ))}
        </Section>

        <Section title="Call Type">
          {TYPES.map((t) => (
            <Check key={t} label={t} count={calls.filter((c) => c.type === t).length} arr={filterType} setArr={setFilterType} toggle={toggle} />
          ))}
        </Section>

        <Section title="Medium">
          {MEDIUMS.map((m) => (
            <Check key={m} label={m} count={calls.filter((c) => c.medium === m).length} arr={filterMedium} setArr={setFilterMedium} toggle={toggle} />
          ))}
        </Section>

        <Section title="Date Range">
          <div style={{ marginBottom: 8 }}>
            <label style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", display: "block", marginBottom: 4 }}>FROM</label>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
              style={{ width: "100%", padding: "6px 8px", border: "1px solid #d1d5db", borderRadius: 7, fontSize: 12, outline: "none", background: "#fff", color: "#374151" }} />
          </div>
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", display: "block", marginBottom: 4 }}>TO</label>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
              style={{ width: "100%", padding: "6px 8px", border: "1px solid #d1d5db", borderRadius: 7, fontSize: 12, outline: "none", background: "#fff", color: "#374151" }} />
          </div>
          {(dateFrom || dateTo) && (
            <button onClick={() => { setDateFrom(""); setDateTo(""); }}
              style={{ marginTop: 6, fontSize: 11, color: "#ef4444", background: "none", border: "none", cursor: "pointer", fontWeight: 600, padding: 0 }}>
              ✕ Clear dates
            </button>
          )}
        </Section>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Toolbar */}
        <div style={{ padding: "14px 24px", borderBottom: "1px solid #e5e7eb", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff" }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#0f2744", fontFamily: "'Sora', sans-serif" }}>Sales Calls</h2>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <input
              value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search client / company..."
              style={{ padding: "7px 14px", border: "1px solid #d1d5db", borderRadius: 8, fontSize: 13, outline: "none", width: 220, fontFamily: "'DM Sans', sans-serif" }}
            />
            {isAdmin && (
              <button onClick={() => exportCSV(filtered)} style={{ ...btnEdit, padding: "8px 14px", fontSize: 13 }}>
                📤 Export CSV
              </button>
            )}
            <button onClick={() => setShowAdd(true)} style={btnPrimary}>+ New Call</button>
          </div>
        </div>

        {/* Card list */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px", display: "flex", flexDirection: "column", gap: 13 }}>
          {filtered.length === 0 && (
            <div style={{ textAlign: "center", color: "#9ca3af", marginTop: 60 }}>No calls match your filters.</div>
          )}
          {filtered.map((c) => (
            <div key={c.id} style={{ background: "#fff", borderRadius: 14, padding: "18px 22px", boxShadow: "0 2px 10px rgba(0,0,0,0.06)", border: "1px solid #f0f0f0" }}>
              {/* Card header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div style={{ display: "flex", gap: 7, alignItems: "center", flexWrap: "wrap" }}>
                  <span style={{ background: "#e8f0fe", color: "#1a56db", borderRadius: 6, padding: "2px 10px", fontSize: 12, fontWeight: 700 }}>{c.id}</span>
                  <span style={{ background: "#f3f4f6", color: "#374151", borderRadius: 6, padding: "2px 10px", fontSize: 12, fontWeight: 600 }}>{c.round}</span>
                  <span style={{ background: "#f9fafb", color: "#6b7280", borderRadius: 6, padding: "2px 10px", fontSize: 12, border: "1px solid #e5e7eb" }}>{c.type}</span>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ fontSize: 18 }}>{MEDIUM_ICON[c.medium]}</span>
                  {isAdmin && (
                    <>
                      <button onClick={() => setEditCall(c)} style={btnEdit}>Edit</button>
                      <button onClick={() => setConfirmDelete(c)} style={btnDanger}>Delete</button>
                    </>
                  )}
                </div>
              </div>

              {/* Card body */}
              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1.2fr 1.5fr", gap: 12, alignItems: "start" }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#0f2744", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
                    {c.client.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{c.client}</div>
                    <div style={{ fontSize: 12, color: "#6b7280" }}>🏢 {c.company}</div>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 2 }}>Product</div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>💼 {c.product}</div>
                  <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>
                    <span style={{ display: "inline-block", width: 20, height: 20, borderRadius: "50%", background: "#e5e7eb", textAlign: "center", lineHeight: "20px", fontSize: 10, fontWeight: 700, marginRight: 5 }}>
                      {c.rep.split(" ").map((n) => n[0]).join("")}
                    </span>
                    {c.rep}
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 12, color: "#9ca3af" }}>🕐 {c.date}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>{c.time}</div>
                  <div style={{ display: "flex", gap: 6, justifyContent: "flex-end", flexWrap: "wrap" }}>
                    {(c.tags || []).map((t) => (
                      <span key={t} style={{ background: "#f0fdf4", color: "#15803d", border: "1px solid #bbf7d0", borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>{t}</span>
                    ))}
                    <Badge status={c.status} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modals */}
      {showAdd && (
        <CallForm title="Schedule New Call" reps={reps} onClose={() => setShowAdd(false)}
          onSave={(c) => { onAdd(c); setShowAdd(false); }} />
      )}
      {editCall && (
        <CallForm title="Edit Call" reps={reps} initial={editCall} onClose={() => setEditCall(null)}
          onSave={(c) => { onEdit({ ...editCall, ...c }); setEditCall(null); }} />
      )}
      {confirmDelete && (
        <Modal title="Confirm Delete" onClose={() => setConfirmDelete(null)} width={400}>
          <p style={{ color: "#374151", fontSize: 14 }}>
            Delete call for <b>{confirmDelete.client}</b> at <b>{confirmDelete.company}</b>?
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20 }}>
            <button onClick={() => setConfirmDelete(null)} style={{ padding: "9px 20px", borderRadius: 8, border: "1px solid #d1d5db", background: "#fff", cursor: "pointer", fontWeight: 600, fontSize: 13 }}>
              Cancel
            </button>
            <button onClick={() => { onDelete(confirmDelete.id); setConfirmDelete(null); }} style={{ ...btnPrimary, background: "#b71c1c" }}>
              Delete
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
