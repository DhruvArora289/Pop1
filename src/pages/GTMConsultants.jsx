import { useState } from "react";
import RepForm from "../components/RepForm";
import Modal from "../components/Modal";
import { btnPrimary, btnEdit, btnDanger } from "../constants";

export default function GTMConsultants({ calls, reps, user, onAddRep, onEditRep, onDeleteRep }) {
  const isAdmin = user.role === "admin";
  const [showAdd,       setShowAdd]       = useState(false);
  const [editRep,       setEditRep]       = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  return (
    <div style={{ padding: "28px 32px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: "#0f2744", fontFamily: "'Sora', sans-serif" }}>GTM Consultants</h1>
          <p style={{ margin: "4px 0 0", color: "#6b7280", fontSize: 14 }}>Individual rep breakdown and activity</p>
        </div>
        {isAdmin && <button onClick={() => setShowAdd(true)} style={btnPrimary}>+ Add Consultant</button>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 18 }}>
        {reps.map((rep) => {
          const rc  = calls.filter((c) => c.rep === rep.name);
          const won = rc.filter((c) => c.status === "Closed Won").length;
          const wr  = rc.length ? Math.round((won / rc.length) * 100) : 0;

          return (
            <div key={rep.name} style={{ background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)", border: "1px solid #f0f0f0" }}>
              {/* Rep header */}
              <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 18 }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: "#0f2744", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 800 }}>
                  {rep.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: 16, color: "#0f2744", fontFamily: "'Sora', sans-serif" }}>{rep.name}</div>
                  <div style={{ fontSize: 12, color: "#6b7280" }}>{rep.role} · {rep.region}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: "#10b981", fontFamily: "'Sora', sans-serif" }}>{wr}%</div>
                  <div style={{ fontSize: 11, color: "#9ca3af" }}>Win Rate</div>
                </div>
              </div>

              {/* Stats grid */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: isAdmin ? 14 : 0 }}>
                {[
                  ["Total",     rc.length,                                              "#e8f0fe", "#1a56db"],
                  ["Won",       won,                                                    "#e8f5e9", "#10b981"],
                  ["Scheduled", rc.filter((c) => c.status === "Scheduled").length,     "#eff6ff", "#3b82f6"],
                  ["No Shows",  rc.filter((c) => c.status === "No Show").length,       "#fce4ec", "#ef4444"],
                ].map(([l, v, bg, color]) => (
                  <div key={l} style={{ background: bg, borderRadius: 10, padding: "10px 12px" }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color, fontFamily: "'Sora', sans-serif" }}>{v}</div>
                    <div style={{ fontSize: 11, color, fontWeight: 600, opacity: 0.8 }}>{l}</div>
                  </div>
                ))}
              </div>

              {isAdmin && (
                <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                  <button onClick={() => setEditRep(rep)} style={btnEdit}>Edit</button>
                  <button onClick={() => setConfirmDelete(rep)} style={btnDanger}>Remove</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showAdd && (
        <RepForm title="Add GTM Consultant" onClose={() => setShowAdd(false)}
          onSave={(r) => { onAddRep(r); setShowAdd(false); }} />
      )}
      {editRep && (
        <RepForm title="Edit Consultant" initial={editRep} onClose={() => setEditRep(null)}
          onSave={(r) => { onEditRep(r); setEditRep(null); }} />
      )}
      {confirmDelete && (
        <Modal title="Remove Consultant" onClose={() => setConfirmDelete(null)} width={400}>
          <p style={{ color: "#374151", fontSize: 14 }}>Remove <b>{confirmDelete.name}</b> from the team?</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20 }}>
            <button onClick={() => setConfirmDelete(null)} style={{ padding: "9px 20px", borderRadius: 8, border: "1px solid #d1d5db", background: "#fff", cursor: "pointer", fontWeight: 600, fontSize: 13 }}>
              Cancel
            </button>
            <button onClick={() => { onDeleteRep(confirmDelete.name); setConfirmDelete(null); }} style={{ ...btnPrimary, background: "#b71c1c" }}>
              Remove
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
