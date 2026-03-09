import { useState } from "react";
import Modal from "./Modal";
import { PRODUCTS, TYPES, MEDIUMS, STATUS_COLORS, inputStyle, btnPrimary } from "../constants";

const Field = ({ label, k, opts, form, set }) => (
  <div style={{ marginBottom: 14 }}>
    <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 4 }}>
      {label}
    </label>
    {opts ? (
      <select value={form[k]} onChange={(e) => set(k, e.target.value)} style={inputStyle}>
        {opts.map((o) => <option key={o}>{o}</option>)}
      </select>
    ) : (
      <input value={form[k]} onChange={(e) => set(k, e.target.value)} style={inputStyle} />
    )}
  </div>
);

export default function CallForm({ initial = {}, reps, onSave, onClose, title }) {
  const [form, setForm] = useState({
    client: "", company: "", region: "USA",
    rep: reps[0]?.name || "",
    product: PRODUCTS[0], medium: "Video",
    type: TYPES[0], status: "Scheduled",
    date: "10, Mar 2026", time: "10:00 AM – 10:45 AM",
    tags: "",
    ...initial,
    tags: Array.isArray(initial.tags) ? initial.tags.join(", ") : (initial.tags || ""),
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = () => {
    if (!form.client || !form.company) return;
    const tags = form.tags
      ? form.tags.split(",").map((t) => t.trim()).filter(Boolean)
      : [];
    onSave({ ...form, tags });
  };

  return (
    <Modal title={title} onClose={onClose}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <Field label="Client Name" k="client" form={form} set={set} />
        <Field label="Company"     k="company" form={form} set={set} />
        <Field label="Region"      k="region"  opts={["USA", "Canada"]} form={form} set={set} />
        <Field label="Assigned Rep" k="rep"    opts={reps.map((r) => r.name)} form={form} set={set} />
        <Field label="Product"     k="product" opts={PRODUCTS} form={form} set={set} />
        <Field label="Call Medium" k="medium"  opts={MEDIUMS} form={form} set={set} />
        <Field label="Call Type"   k="type"    opts={TYPES} form={form} set={set} />
        <Field label="Status"      k="status"  opts={Object.keys(STATUS_COLORS)} form={form} set={set} />
        <Field label="Date"        k="date" form={form} set={set} />
        <Field label="Time"        k="time" form={form} set={set} />
      </div>

      <div style={{ marginBottom: 14 }}>
        <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 4 }}>
          Tags <span style={{ color: "#9ca3af", fontWeight: 400 }}>(comma separated)</span>
        </label>
        <input
          value={form.tags}
          onChange={(e) => set("tags", e.target.value)}
          placeholder="e.g. High Value, Demo"
          style={inputStyle}
        />
      </div>

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <button onClick={onClose} style={{ padding: "9px 20px", borderRadius: 8, border: "1px solid #d1d5db", background: "#fff", cursor: "pointer", fontWeight: 600, fontSize: 13 }}>
          Cancel
        </button>
        <button onClick={handleSave} style={btnPrimary}>
          Save Call
        </button>
      </div>
    </Modal>
  );
}
