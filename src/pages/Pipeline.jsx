import { useState, useRef } from "react";
import { MEDIUM_ICON } from "../constants";

const STAGES = ["Scheduled", "Follow-up Pending", "Rescheduled", "Closed Won", "Closed Lost"];
const COLORS  = {
  "Scheduled":        "#1a56db",
  "Follow-up Pending":"#f59e0b",
  "Rescheduled":      "#7c3aed",
  "Closed Won":       "#10b981",
  "Closed Lost":      "#ef4444",
};

export default function Pipeline({ calls, onEdit }) {
  const [dragging,  setDragging]  = useState(null); // { callId, startX, startY, curX, curY }
  const [overStage, setOverStage] = useState(null);
  const [toast,     setToast]     = useState(null);
  const columnRefs = useRef({});

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2800); };

  const getStageAtPoint = (x, y) => {
    for (const [stage, el] of Object.entries(columnRefs.current)) {
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return stage;
    }
    return null;
  };

  const onPointerDown = (e, callId) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging({ callId, startX: e.clientX, startY: e.clientY, curX: e.clientX, curY: e.clientY });
  };

  const onPointerMove = (e) => {
    if (!dragging) return;
    e.preventDefault();
    setDragging((d) => ({ ...d, curX: e.clientX, curY: e.clientY }));
    setOverStage(getStageAtPoint(e.clientX, e.clientY));
  };

  const onPointerUp = (e) => {
    if (!dragging) return;
    const targetStage = getStageAtPoint(e.clientX, e.clientY);
    const call = calls.find((c) => c.id === dragging.callId);
    if (call && targetStage && call.status !== targetStage) {
      onEdit({ ...call, status: targetStage });
      showToast(`"${call.client}" → ${targetStage}`);
    }
    setDragging(null);
    setOverStage(null);
  };

  const draggedCall = dragging ? calls.find((c) => c.id === dragging.callId) : null;
  const hasMoved    = dragging && (
    Math.abs(dragging.curX - dragging.startX) > 4 ||
    Math.abs(dragging.curY - dragging.startY) > 4
  );

  return (
    <div
      style={{ padding: "28px 32px", position: "relative", userSelect: "none" }}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800, color: "#0f2744", fontFamily: "'Sora', sans-serif" }}>
        Pipeline
      </h1>
      <p style={{ margin: "0 0 24px", color: "#6b7280", fontSize: 14 }}>
        Drag cards between columns to update status
      </p>

      {/* Floating ghost card while dragging */}
      {dragging && hasMoved && draggedCall && (
        <div style={{
          position: "fixed",
          left: dragging.curX - 110, top: dragging.curY - 30,
          width: 220, background: "#fff", borderRadius: 10,
          padding: "12px 14px", pointerEvents: "none",
          boxShadow: "0 12px 40px rgba(0,0,0,0.22)",
          border: `2px solid ${COLORS[draggedCall.status] || "#0f2744"}`,
          zIndex: 9999, opacity: 0.95, transform: "rotate(2deg)",
        }}>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>{draggedCall.client}</div>
          <div style={{ fontSize: 12, color: "#6b7280" }}>🏢 {draggedCall.company}</div>
          <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 4 }}>{draggedCall.rep}</div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)",
          background: "#0f2744", color: "#fff", borderRadius: 10,
          padding: "10px 22px", fontSize: 13, fontWeight: 600,
          boxShadow: "0 6px 24px rgba(0,0,0,0.18)", zIndex: 9998, whiteSpace: "nowrap",
        }}>
          ✅ {toast}
        </div>
      )}

      {/* Columns */}
      <div style={{ display: "flex", gap: 14, overflowX: "auto", paddingBottom: 16, alignItems: "flex-start" }}>
        {STAGES.map((stage) => {
          const sc     = calls.filter((c) => c.status === stage);
          const isOver = overStage === stage && dragging;

          return (
            <div
              key={stage}
              ref={(el) => (columnRefs.current[stage] = el)}
              style={{
                minWidth: 240, flexShrink: 0, minHeight: 160,
                background: isOver ? `${COLORS[stage]}10` : "#f9fafb",
                borderRadius: 14, padding: 16,
                border: isOver ? `2px dashed ${COLORS[stage]}` : "1px solid #e5e7eb",
                transition: "background 0.1s, border 0.1s",
              }}
            >
              {/* Column header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: COLORS[stage] }}>{stage}</span>
                <span style={{ background: COLORS[stage], color: "#fff", borderRadius: 20, padding: "2px 10px", fontSize: 12, fontWeight: 700 }}>
                  {sc.length}
                </span>
              </div>

              {/* Drop indicator at top when hovering */}
              {isOver && (
                <div style={{
                  marginBottom: 10, height: 44, borderRadius: 8,
                  border: `2px dashed ${COLORS[stage]}`,
                  background: `${COLORS[stage]}15`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 12, color: COLORS[stage], fontWeight: 700,
                }}>
                  Drop here ↓
                </div>
              )}

              {sc.length === 0 && !isOver && (
                <div style={{ color: "#d1d5db", fontSize: 13, textAlign: "center", padding: "24px 0" }}>
                  No calls
                </div>
              )}

              {/* Cards */}
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {sc.map((c) => {
                  const isBeingDragged = dragging?.callId === c.id && hasMoved;
                  return (
                    <div
                      key={c.id}
                      onPointerDown={(e) => onPointerDown(e, c.id)}
                      style={{
                        background: "#fff", borderRadius: 10, padding: "12px 14px",
                        boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
                        cursor: dragging ? "grabbing" : "grab",
                        opacity: isBeingDragged ? 0.3 : 1,
                        border: "1px solid #f0f0f0",
                        transition: "opacity 0.15s",
                        touchAction: "none",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                        <div style={{ fontWeight: 700, fontSize: 13 }}>{c.client}</div>
                        <span style={{ fontSize: 11, color: "#c0c0c0" }}>⠿⠿</span>
                      </div>
                      <div style={{ fontSize: 12, color: "#6b7280" }}>🏢 {c.company}</div>
                      <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>💼 {c.product}</div>
                      <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 6 }}>
                        🕐 {c.date} · {MEDIUM_ICON[c.medium] || c.medium}
                      </div>
                      <div style={{ marginTop: 8 }}>
                        <span style={{ fontSize: 11, background: "#f3f4f6", color: "#374151", padding: "2px 8px", borderRadius: 5, fontWeight: 600 }}>
                          {c.rep}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
