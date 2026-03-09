import { useState, useEffect } from "react";
import { sb } from "../lib/supabase";
import { INIT_CALLS, INIT_REPS } from "../constants";

/**
 * Custom hook that handles all data operations:
 * - Fetching calls + reps from Supabase on login
 * - Seeding initial data if DB is empty
 * - CRUD operations (add, edit, delete) with optimistic UI updates
 */
export function useData(user) {
  const [calls, setCalls] = useState(() => {
    const saved = localStorage.getItem("crm_calls");
    return saved ? JSON.parse(saved) : INIT_CALLS;
  });
  const [reps, setReps] = useState(() => {
    const saved = localStorage.getItem("crm_reps");
    return saved ? JSON.parse(saved) : INIT_REPS;
  });
  const [loading, setLoading] = useState(false);
  const [dbError, setDbError] = useState(false);

  // Sync with localStorage
  useEffect(() => {
    localStorage.setItem("crm_calls", JSON.stringify(calls));
  }, [calls]);

  useEffect(() => {
    localStorage.setItem("crm_reps", JSON.stringify(reps));
  }, [reps]);

  // Load data from Supabase when user logs in
  useEffect(() => {
    if (!user) return;
    setLoading(true);

    Promise.all([
      sb("calls?select=*&order=id.desc"),
      sb("reps?select=*"),
    ])
      .then(([callsData, repsData]) => {
        // If the DB is empty, try to seed it
        if (callsData.length === 0 && repsData.length === 0) {
          console.log("DB is empty, seeding...");
          return Promise.all([
            sb("calls", { method: "POST", body: JSON.stringify(INIT_CALLS) }),
            sb("reps", { method: "POST", body: JSON.stringify(INIT_REPS) }),
          ]).then(() =>
            Promise.all([
              sb("calls?select=*&order=id.desc"),
              sb("reps?select=*"),
            ])
          );
        }
        return [callsData, repsData];
      })
      .then(([callsData, repsData]) => {
        setCalls(callsData);
        setReps(repsData);
        setDbError(false);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Supabase sync failed:", err);
        setDbError(true);
        setLoading(false);
      });
  }, [user]);

  // ── CALL MUTATIONS ──────────────────────────────────────────────────────────
  const addCall = async (call) => {
    const newCall = { ...call, id: `C-${Date.now()}`, round: "R-1" };
    setCalls((prev) => [newCall, ...prev]);
    try {
      await sb("calls", { method: "POST", body: JSON.stringify([newCall]) });
    } catch (e) {
      console.error("Failed to save to Supabase:", e);
      // We keep it in local state (already updated)
    }
  };

  const editCall = async (updated) => {
    setCalls((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    try {
      const { id, ...data } = updated;
      await sb(`calls?id=eq.${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
    } catch (e) {
      console.error("Failed to update Supabase:", e);
    }
  };

  const deleteCall = async (id) => {
    setCalls((prev) => prev.filter((c) => c.id !== id));
    try {
      await sb(`calls?id=eq.${id}`, { method: "DELETE" });
    } catch (e) {
      console.error("Failed to delete from Supabase:", e);
    }
  };

  // ── REP MUTATIONS ───────────────────────────────────────────────────────────
  const addRep = async (rep) => {
    setReps((prev) => [...prev, rep]);
    try {
      await sb("reps", { method: "POST", body: JSON.stringify([rep]) });
    } catch (e) {
      console.error("Failed to save rep:", e);
    }
  };

  const editRep = async (rep) => {
    setReps((prev) => prev.map((r) => (r.name === rep.name ? rep : r)));
    try {
      await sb(`reps?name=eq.${encodeURIComponent(rep.name)}`, {
        method: "PATCH",
        body: JSON.stringify(rep),
      });
    } catch (e) {
      console.error("Failed to update rep:", e);
    }
  };

  const deleteRep = async (name) => {
    setReps((prev) => prev.filter((r) => r.name !== name));
    try {
      await sb(`reps?name=eq.${encodeURIComponent(name)}`, { method: "DELETE" });
    } catch (e) {
      console.error("Failed to delete rep:", e);
    }
  };

  return {
    calls, reps, loading, dbError,
    addCall, editCall, deleteCall,
    addRep, editRep, deleteRep,
  };
}
