import { useState, useEffect } from "react";

// Layout
import Navbar from "./components/Navbar";

// Pages
import LoginPage      from "./pages/LoginPage";
import Dashboard      from "./pages/Dashboard";
import SalesCalls     from "./pages/SalesCalls";
import GTMConsultants from "./pages/GTMConsultants";
import Pipeline       from "./pages/Pipeline";
import AIAnalyzer     from "./pages/AIAnalyzer";
import AdminPanel     from "./pages/AdminPanel";

// Data hook
import { useData } from "./hooks/useData";

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("crm_user");
    return saved ? JSON.parse(saved) : null;
  });
  const isAdmin = user?.role === "admin";

  const tabs = [
    "Dashboard",
    "Sales Calls",
    "GTM Consultants",
    "Pipeline",
    "AI Analyzer",
    ...(isAdmin ? ["Admin Panel"] : []),
  ];

  const [tab, setTab] = useState(() => {
    const saved = localStorage.getItem("crm_tab");
    return (saved && tabs.includes(saved)) ? saved : "Dashboard";
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem("crm_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("crm_user");
    }
  }, [user]);

  useEffect(() => {
    if (tab) {
      localStorage.setItem("crm_tab", tab);
    }
  }, [tab]);

  const {
    calls, reps, loading, dbError,
    addCall, editCall, deleteCall,
    addRep,  editRep,  deleteRep,
  } = useData(user);



  if (!user) {
    return <LoginPage onLogin={(u) => { setUser(u); }} />;
  }

  const pages = {
    "Dashboard":       <Dashboard      calls={calls} reps={reps} />,
    "Sales Calls":     <SalesCalls     calls={calls} reps={reps} user={user} onAdd={addCall} onEdit={editCall} onDelete={deleteCall} />,
    "GTM Consultants": <GTMConsultants calls={calls} reps={reps} user={user} onAddRep={addRep} onEditRep={editRep} onDeleteRep={deleteRep} />,
    "Pipeline":        <Pipeline       calls={calls} onEdit={editCall} />,
    "AI Analyzer":     <AIAnalyzer />,
    "Admin Panel":     <AdminPanel     calls={calls} reps={reps} />,
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f4f6f9", fontFamily: "'DM Sans', sans-serif" }}>
      <Navbar
        user={user}
        tab={tab}
        tabs={tabs}
        onTabChange={setTab}
        onSignOut={() => setUser(null)}
        loading={loading}
        dbError={dbError}
      />
      <div style={{ minHeight: "calc(100vh - 56px)" }}>
        {pages[tab]}
      </div>
    </div>
  );
}
