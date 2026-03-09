import { useState } from "react";
import { USERS, inputStyle, btnPrimary } from "../constants";

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      const user = USERS.find((u) => u.username === username && u.password === password);
      if (user) {
        onLogin(user);
      } else {
        setError("Invalid username or password.");
        setLoading(false);
      }
    }, 600);
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#0f2744",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <div style={{
        background: "#fff", borderRadius: 20, padding: "44px 40px",
        width: 400, boxShadow: "0 30px 80px rgba(0,0,0,0.3)",
      }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            display: "inline-block", background: "#0f2744", color: "#fff",
            fontFamily: "'Sora', sans-serif", fontWeight: 800, fontSize: 22,
            padding: "8px 18px", borderRadius: 12, marginBottom: 16,
          }}>
            pop<span style={{ color: "#10b981" }}>1</span>
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#0f2744", fontFamily: "'Sora', sans-serif" }}>
            Welcome back
          </div>
          <div style={{ fontSize: 14, color: "#6b7280", marginTop: 4 }}>
            Sign in to your GTM workspace
          </div>
        </div>

        {/* Fields */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>
            Username
          </label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. admin"
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            style={{ ...inputStyle, padding: "10px 14px", fontSize: 14 }}
          />
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            style={{ ...inputStyle, padding: "10px 14px", fontSize: 14 }}
          />
        </div>

        {error && (
          <div style={{ background: "#fce4ec", color: "#b71c1c", borderRadius: 8, padding: "8px 14px", fontSize: 13, marginBottom: 14, fontWeight: 600 }}>
            {error}
          </div>
        )}

        <button
          onClick={handleLogin}
          disabled={loading}
          style={{ ...btnPrimary, width: "100%", padding: "12px", fontSize: 15, opacity: loading ? 0.7 : 1 }}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>

        {/* Demo hint */}
        <div style={{ marginTop: 20, background: "#f9fafb", borderRadius: 10, padding: "12px 16px", fontSize: 12, color: "#6b7280" }}>
          <div style={{ fontWeight: 700, marginBottom: 6, color: "#374151" }}>Demo Accounts</div>
          <div>👑 <b>admin</b> / admin123 — Full admin access</div>
          <div style={{ marginTop: 4 }}>👤 <b>priya</b> / rep123 — Sales Rep view</div>
        </div>
      </div>
    </div>
  );
}
