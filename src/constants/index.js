// ── USERS ─────────────────────────────────────────────────────────────────────
export const USERS = [
  { username: "admin", password: "admin123", role: "admin", name: "Dhruv Arora", initials: "DA" },
  { username: "priya", password: "rep123",   role: "rep",   name: "Priya Mehta",  initials: "PM" },
  { username: "arjun", password: "rep123",   role: "rep",   name: "Arjun Nair",   initials: "AN" },
  { username: "sneha", password: "rep123",   role: "rep",   name: "Sneha Kapoor", initials: "SK" },
  { username: "rahul", password: "rep123",   role: "rep",   name: "Rahul Sharma", initials: "RS" },
];

// ── SEED DATA ─────────────────────────────────────────────────────────────────
export const INIT_CALLS = [
  { id: "C-10421", round: "R-1", client: "Sarah Mitchell", company: "Stripe",    region: "USA",    rep: "Dhruv Arora",  product: "Pop Analytics Suite", medium: "Video",    type: "Discovery Call", status: "Scheduled",       date: "09, Mar 2026", time: "09:00 AM – 09:45 AM", tags: ["High Value"] },
  { id: "C-10422", round: "R-2", client: "James O'Brien",  company: "Shopify",   region: "Canada", rep: "Priya Mehta",  product: "Pop Engage Pro",      medium: "Video",    type: "Demo Call",      status: "Rescheduled",     date: "09, Mar 2026", time: "11:00 AM – 11:30 AM", tags: ["Demo"] },
  { id: "C-10423", round: "R-1", client: "Aiko Tanaka",    company: "Notion",    region: "USA",    rep: "Arjun Nair",   product: "Pop Analytics Suite", medium: "Phone",    type: "Follow-up",      status: "Follow-up Pending", date: "09, Mar 2026", time: "01:00 PM – 01:30 PM", tags: [] },
  { id: "C-10424", round: "R-3", client: "Marcus Webb",    company: "Linear",    region: "USA",    rep: "Sneha Kapoor", product: "Pop CRM Core",        medium: "Video",    type: "Negotiation",    status: "Closed Won",      date: "08, Mar 2026", time: "03:00 PM – 04:00 PM", tags: ["High Value", "Won"] },
  { id: "C-10425", round: "R-1", client: "Fiona Blake",    company: "Figma",     region: "USA",    rep: "Rahul Sharma", product: "Pop Engage Pro",      medium: "In-person",type: "Discovery Call", status: "No Show",         date: "08, Mar 2026", time: "10:00 AM – 10:45 AM", tags: [] },
  { id: "C-10426", round: "R-2", client: "Liam Chen",      company: "Vercel",    region: "USA",    rep: "Dhruv Arora",  product: "Pop Analytics Suite", medium: "Video",    type: "Demo Call",      status: "Scheduled",       date: "10, Mar 2026", time: "02:00 PM – 02:45 PM", tags: ["Demo"] },
  { id: "C-10427", round: "R-1", client: "Nina Patel",     company: "Atlassian", region: "Canada", rep: "Priya Mehta",  product: "Pop CRM Core",        medium: "Phone",    type: "Discovery Call", status: "Scheduled",       date: "10, Mar 2026", time: "04:00 PM – 04:30 PM", tags: [] },
  { id: "C-10428", round: "R-2", client: "Tom Erikson",    company: "HubSpot",   region: "USA",    rep: "Arjun Nair",   product: "Pop Engage Pro",      medium: "Video",    type: "Demo Call",      status: "Closed Lost",     date: "07, Mar 2026", time: "11:00 AM – 12:00 PM", tags: ["Lost"] },
];

export const INIT_REPS = [
  { name: "Dhruv Arora",  role: "Sales Rep", region: "USA"    },
  { name: "Priya Mehta",  role: "Sales Rep", region: "Canada" },
  { name: "Arjun Nair",   role: "Sales Rep", region: "USA"    },
  { name: "Sneha Kapoor", role: "Sales Rep", region: "USA"    },
  { name: "Rahul Sharma", role: "Sales Rep", region: "USA"    },
];

// ── LOOKUP MAPS ───────────────────────────────────────────────────────────────
export const STATUS_COLORS = {
  "Scheduled":       { bg: "#e8f5e9", text: "#2e7d32", border: "#a5d6a7" },
  "Rescheduled":     { bg: "#fff8e1", text: "#f57f17", border: "#ffe082" },
  "Follow-up Pending":{ bg: "#e3f2fd", text: "#1565c0", border: "#90caf9" },
  "Closed Won":      { bg: "#e8f5e9", text: "#1b5e20", border: "#66bb6a" },
  "Closed Lost":     { bg: "#fce4ec", text: "#b71c1c", border: "#ef9a9a" },
  "No Show":         { bg: "#f3e5f5", text: "#6a1b9a", border: "#ce93d8" },
};

export const MEDIUM_ICON = { "Video": "🎥", "Phone": "📞", "In-person": "🤝" };

export const PRODUCTS = ["Pop Analytics Suite", "Pop Engage Pro", "Pop CRM Core"];
export const TYPES    = ["Discovery Call", "Demo Call", "Follow-up", "Negotiation", "Onboarding"];
export const MEDIUMS  = ["Video", "Phone", "In-person"];

// ── SHARED STYLES ─────────────────────────────────────────────────────────────
export const inputStyle = {
  width: "100%", padding: "8px 12px", border: "1px solid #d1d5db",
  borderRadius: 8, fontSize: 13, fontFamily: "'DM Sans', sans-serif",
  outline: "none", boxSizing: "border-box", background: "#fafafa",
};

export const btnPrimary = {
  padding: "9px 20px", background: "#0f2744", color: "#fff",
  border: "none", borderRadius: 8, cursor: "pointer",
  fontWeight: 700, fontSize: 13, fontFamily: "'DM Sans', sans-serif",
};

export const btnDanger = {
  padding: "6px 12px", background: "#fce4ec", color: "#b71c1c",
  border: "1px solid #ef9a9a", borderRadius: 7, cursor: "pointer", fontWeight: 600, fontSize: 12,
};

export const btnEdit = {
  padding: "6px 12px", background: "#e3f2fd", color: "#1565c0",
  border: "1px solid #90caf9", borderRadius: 7, cursor: "pointer", fontWeight: 600, fontSize: 12,
};
