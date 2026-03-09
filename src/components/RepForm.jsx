import { useState } from "react";
import Modal from "./Modal";
import { inputStyle, btnPrimary } from "../constants";

export default function RepForm({ initial = {}, onSave, onClose, title }) {
  const [form, setForm] = useState({ name: "", role: "Sales Rep", region: "USA", ...initial });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <Modal title={title} onClose={onClose} width={400}>
      {[["Name", "name"], ["Role", "role"], ["Region", "region"]].map(([label, k]) => (
        <div key={k} style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 4 }}>
            {label}
          </label>
          {k === "region" ? (
            <select value={form[k]} onChange={(e) => set(k, e.target.value)} style={inputStyle}>
              <option>USA</option>
              <option>Canada</option>
            </select>
          ) : (
            <input value={form[k]} onChange={(e) => set(k, e.target.value)} style={inputStyle} />
          )}
        </div>
      ))}

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <button onClick={onClose} style={{ padding: "9px 20px", borderRadius: 8, border: "1px solid #d1d5db", background: "#fff", cursor: "pointer", fontWeight: 600, fontSize: 13 }}>
          Cancel
        </button>
        <button onClick={() => form.name && onSave(form)} style={btnPrimary}>
          Save
        </button>
      </div>
    </Modal>
  );
}
