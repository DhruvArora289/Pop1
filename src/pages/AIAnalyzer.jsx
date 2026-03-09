import { useState, useEffect, useRef } from "react";
import { AI_BASE } from "../lib/supabase";
import { inputStyle, btnPrimary, btnEdit } from "../constants";

const SENTIMENT_COLOR = {
  Positive: { bg: "#e8f5e9", text: "#2e7d32", icon: "😊" },
  Negative: { bg: "#fce4ec", text: "#b71c1c", icon: "😟" },
  Neutral:  { bg: "#f3f4f6", text: "#374151", icon: "😐" },
};

function AnalysisView({ data }) {
  if (!data) return null;
  if (data.error) {
    return (
      <div style={{ background: "#fce4ec", color: "#b71c1c", borderRadius: 12, padding: 20, border: "1px solid #f8bbd0" }}>
        <div style={{ fontWeight: 800, marginBottom: 8, fontSize: 15 }}>❌ AI Analysis Error</div>
        <div style={{ fontSize: 14, lineHeight: 1.5 }}>{data.error}</div>
      </div>
    );
  }
  const a = data.analysis || data;
  const sent = SENTIMENT_COLOR[a.sentiment] || SENTIMENT_COLOR.Neutral;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Summary + Sentiment */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 16 }}>
        <div style={{ background: "#f9fafb", borderRadius: 12, padding: 18, border: "1px solid #e5e7eb" }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Summary</div>
          <div style={{ fontSize: 14, color: "#111", lineHeight: 1.6 }}>{a.summary}</div>
        </div>
        <div style={{ background: sent.bg, borderRadius: 12, padding: "18px 24px", textAlign: "center", minWidth: 100 }}>
          <div style={{ fontSize: 28 }}>{sent.icon}</div>
          <div style={{ fontSize: 13, fontWeight: 800, color: sent.text, marginTop: 4 }}>{a.sentiment}</div>
          <div style={{ fontSize: 11, color: sent.text, opacity: 0.7 }}>Sentiment</div>
        </div>
      </div>

      {/* Objections */}
      {a.objections?.length > 0 && (
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#0f2744", marginBottom: 10, fontFamily: "'Sora', sans-serif" }}>🎯 Objections Detected</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {a.objections.map((obj, i) => (
              <div key={i} style={{ background: "#fff8e1", borderRadius: 12, padding: 16, border: "1px solid #ffe082" }}>
                <span style={{ background: "#f57f17", color: "#fff", borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 700 }}>{obj.objection_type}</span>
                <div style={{ fontSize: 13, color: "#374151", margin: "8px 0" }}><b>Client: </b>"{obj.client_quote}"</div>
                <div style={{ fontSize: 13, color: "#2e7d32", background: "#e8f5e9", borderRadius: 8, padding: "8px 12px" }}>
                  <b>💬 Suggested: </b>{obj.suggested_response}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3-col grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
        {[
          ["✅ Positive Signals", a.positive_signals, "#e8f5e9", "#2e7d32"],
          ["⚠️ Constraints",      a.constraints,      "#fff8e1", "#f57f17"],
          ["🚀 Next Steps",       a.next_steps,        "#e3f2fd", "#1565c0"],
        ].map(([title, items, bg, color]) => (
          <div key={title} style={{ background: bg, borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color, marginBottom: 10 }}>{title}</div>
            {!(items?.length) ? (
              <div style={{ fontSize: 12, color: "#9ca3af" }}>None detected</div>
            ) : (items || []).map((item, i) => (
              <div key={i} style={{ fontSize: 13, color: "#374151", marginBottom: 6, display: "flex", gap: 8 }}>
                <span style={{ color, fontWeight: 700 }}>•</span>
                <span>{typeof item === "object" ? JSON.stringify(item) : item}</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Transcript */}
      {data.transcript && (
        <div style={{ background: "#f9fafb", borderRadius: 12, padding: 16, border: "1px solid #e5e7eb" }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>📝 Transcript</div>
          <div style={{ fontSize: 12, color: "#374151", lineHeight: 1.7, maxHeight: 120, overflowY: "auto" }}>{data.transcript}</div>
        </div>
      )}
    </div>
  );
}

export default function AIAnalyzer() {
  const [mode, setMode] = useState("upload");

  // Upload state
  const [file,      setFile]      = useState(null);
  const [geminiKey, setGeminiKey] = useState("");
  const [loading,   setLoading]   = useState(false);
  const [result,    setResult]    = useState(null);
  const [error,     setError]     = useState("");

  // History state
  const [history,        setHistory]        = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [selectedHistory,setSelectedHistory]= useState(null);

  // Live recording state
  const [isRecording,  setIsRecording]  = useState(false);
  const [liveStatus,   setLiveStatus]   = useState("");
  const [liveSuggestion,setLiveSuggestion]=useState("");
  const [liveTranscript,setLiveTranscript]=useState("");
  const [sessionId]    = useState(() => `session-${Date.now()}`);
  const mediaRecorderRef = useRef(null);
  const chunksRef        = useRef([]);
  const intervalRef      = useRef(null);

  const handleAnalyze = async () => {
    if (!file) return;
    console.log("🚀 Starting analysis for file:", file.name, "Key present:", !!geminiKey);
    setLoading(true); setError(""); setResult(null);
    const formData = new FormData();
    formData.append("file", file);
    if (geminiKey) formData.append("api_key", geminiKey);
    try {
      console.log("📡 Sending request to:", `${AI_BASE}/analyze-audio`);
      const res = await fetch(`${AI_BASE}/analyze-audio`, { method: "POST", body: formData });
      console.log("📥 Response status:", res.status);
      if (!res.ok) { 
        const e = await res.json(); 
        console.error("❌ Analysis error response:", e);
        throw new Error(e.detail || "Analysis failed"); 
      }
      const data = await res.json();
      console.log("✅ Analysis successful:", data);
      setResult(data);
    } catch (e) {
      console.error("❌ Catch block error:", e);
      setError(`❌ ${e.message}. Make sure your Python AI service is running at ${AI_BASE}`);
    }
    setLoading(false);
  };

  const loadHistory = async () => {
    setHistoryLoading(true);
    try { setHistory(await (await fetch(`${AI_BASE}/history`)).json()); }
    catch { setHistory([]); }
    setHistoryLoading(false);
  };
  useEffect(() => { if (mode === "history") loadHistory(); }, [mode]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      setLiveSuggestion("");
      setLiveTranscript("");
      setLiveStatus("🎙️ Recording...");
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.start(1000);
      setIsRecording(true);
      intervalRef.current = setInterval(async () => {
        if (!chunksRef.current.length) return;
        console.log("🎙️ Sending 10s chunk to AI service...");
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const fd = new FormData();
        fd.append("file", blob, "chunk.webm");
        if (geminiKey) fd.append("api_key", geminiKey);
        try {
          const res = await fetch(`${AI_BASE}/analyze-chunk/${sessionId}`, {
            method: "POST",
            body: fd,
          });
          const data = await res.json();
          console.log("💡 Chunk analysis result:", data);
          if (data.chunk_text) setLiveTranscript(data.chunk_text);
          if (data.suggestion) {
            setLiveSuggestion(data.suggestion);
            setLiveStatus("💡 Suggestion ready");
          } else setLiveStatus("🎙️ Listening...");
        } catch (err) {
          console.error("⚠️ Chunk analysis failed:", err);
          setLiveStatus("⚠️ Service unreachable");
        }
      }, 10000);
    } catch {
      setError("Microphone access denied.");
    }
  };

  const stopRecording = async () => {
    clearInterval(intervalRef.current);
    if (!mediaRecorderRef.current) return;

    setLiveStatus("⌛ Finalizing report...");
    
    // Stop the recorder and tracks
    mediaRecorderRef.current.stop();
    mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
    setIsRecording(false);

    // Wait slightly for the final dataavailable event
    setTimeout(async () => {
      console.log("🛑 Recording stopped. Chunks captured:", chunksRef.current.length);
      if (chunksRef.current.length > 0) {
        const fullBlob = new Blob(chunksRef.current, { type: "audio/webm" });
        console.log("📦 Creating full recording blob, size:", fullBlob.size);
        const fd = new FormData();
        fd.append("file", fullBlob, "recording.webm");
        if (geminiKey) fd.append("api_key", geminiKey);

        setLoading(true);
        setMode("upload"); // Switch to upload view to show result
        setResult(null);
        setError("");

        try {
          console.log("📡 Sending full recording for final report...");
          const res = await fetch(`${AI_BASE}/analyze-audio`, {
            method: "POST",
            body: fd,
          });
          console.log("📥 Final report response status:", res.status);
          if (!res.ok) throw new Error("Final report generation failed");
          const data = await res.json();
          console.log("✅ Final report received:", data);
          setResult(data);
          setLiveStatus("✅ Report generated!");
        } catch (e) {
          console.error("❌ Final report error:", e);
          setError(`❌ Failed to generate report: ${e.message}`);
          setMode("live");
        } finally {
          setLoading(false);
          await fetch(`${AI_BASE}/session/${sessionId}`, { method: "DELETE" }).catch(() => {});
        }
      } else {
        console.warn("⚠️ No audio chunks found at stop.");
        setLiveStatus("❌ No audio captured");
      }
    }, 500);
  };

  const tabStyle = (active) => ({
    padding: "8px 20px", borderRadius: 8, border: "none", cursor: "pointer",
    fontWeight: active ? 700 : 500, fontSize: 13, fontFamily: "'DM Sans', sans-serif",
    background: active ? "#0f2744" : "#f3f4f6",
    color: active ? "#fff" : "#374151",
  });

  return (
    <div style={{ padding: "28px 32px", fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: "#0f2744", fontFamily: "'Sora', sans-serif" }}>AI Call Analyzer</h1>
          <p style={{ margin: "4px 0 0", color: "#6b7280", fontSize: 14 }}>Powered by Whisper + Gemini 2.5 Flash</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {[["upload","📁 Upload & Analyze"],["live","🔴 Live Recording"],["history","📋 History"]].map(([m, label]) => (
            <button key={m} onClick={() => setMode(m)} style={tabStyle(mode === m)}>{label}</button>
          ))}
        </div>
      </div>

      {/* Service info banner */}
      <div style={{ background: "#e3f2fd", borderRadius: 10, padding: "10px 16px", marginBottom: 20, fontSize: 13, color: "#1565c0", border: "1px solid #90caf9" }}>
        🔌 Connects to your Python FastAPI service at <b>{AI_BASE}</b>. Start with:{" "}
        <code style={{ background: "#fff", padding: "1px 6px", borderRadius: 4 }}>uvicorn main:app --reload</code> from <b>ai_service/</b>
      </div>

      {/* ── UPLOAD ── */}
      {mode === "upload" && (
        <div style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: 20, alignItems: "start" }}>
          <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
            <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 700, color: "#0f2744", fontFamily: "'Sora', sans-serif" }}>Upload Call Recording</h3>
            <div
              onClick={() => document.getElementById("audioInput").click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) setFile(f); }}
              style={{ border: "2px dashed #d1d5db", borderRadius: 12, padding: "24px 16px", textAlign: "center", marginBottom: 16, background: file ? "#f0fdf4" : "#fafafa", cursor: "pointer" }}
            >
              <div style={{ fontSize: 32, marginBottom: 8 }}>🎵</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: file ? "#15803d" : "#374151" }}>{file ? file.name : "Click or drag audio file here"}</div>
              <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 4 }}>Supports .wav, .mp3, .m4a, .ogg</div>
              <input id="audioInput" type="file" accept=".wav,.mp3,.m4a,.ogg" style={{ display: "none" }} onChange={(e) => setFile(e.target.files[0])} />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>
                Gemini API Key <span style={{ color: "#9ca3af", fontWeight: 400 }}>(optional if Ollama running)</span>
              </label>
              <input type="password" value={geminiKey} onChange={(e) => setGeminiKey(e.target.value)} placeholder="AIza..." style={inputStyle} />
            </div>
            <button onClick={handleAnalyze} disabled={!file || loading} style={{ ...btnPrimary, width: "100%", padding: "11px", fontSize: 14, opacity: (!file || loading) ? 0.6 : 1 }}>
              {loading ? "⏳ Analyzing..." : "🚀 Analyze Call"}
            </button>
            {error && <div style={{ background: "#fce4ec", color: "#b71c1c", borderRadius: 8, padding: "10px 14px", fontSize: 12, marginTop: 12, lineHeight: 1.5 }}>{error}</div>}
          </div>
          <div>
            {!result && !loading && (
              <div style={{ background: "#fff", borderRadius: 14, padding: 40, boxShadow: "0 2px 12px rgba(0,0,0,0.07)", textAlign: "center", color: "#9ca3af" }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🎙️</div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>Upload a call recording to get AI-powered analysis</div>
              </div>
            )}
            {loading && (
              <div style={{ background: "#fff", borderRadius: 14, padding: 40, boxShadow: "0 2px 12px rgba(0,0,0,0.07)", textAlign: "center" }}>
                <div style={{ fontSize: 40, marginBottom: 16 }}>⏳</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#0f2744", marginBottom: 8 }}>Transcribing & Analyzing...</div>
                <div style={{ fontSize: 13, color: "#6b7280" }}>Whisper is transcribing your audio, then Gemini will analyze the negotiation signals.</div>
              </div>
            )}
            {result && <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}><AnalysisView data={result} /></div>}
          </div>
        </div>
      )}

      {/* ── LIVE ── */}
      {mode === "live" && (
        <div style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: 20, alignItems: "start" }}>
          <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
            <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 700, color: "#0f2744", fontFamily: "'Sora', sans-serif" }}>Live Call Analysis</h3>
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div
                onClick={isRecording ? stopRecording : startRecording}
                style={{ width: 80, height: 80, borderRadius: "50%", background: isRecording ? "#fce4ec" : "#e8f5e9", border: `3px solid ${isRecording ? "#ef4444" : "#10b981"}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 32, cursor: "pointer", boxShadow: isRecording ? "0 0 0 8px rgba(239,68,68,0.15)" : "none" }}>
                {isRecording ? "⏹" : "🎙️"}
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: isRecording ? "#ef4444" : "#374151" }}>
                {isRecording ? "Recording in progress" : "Click to start recording"}
              </div>
              <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>{liveStatus || "AI suggestions every 10 seconds"}</div>
            </div>
            {isRecording
              ? <button onClick={stopRecording}  style={{ ...btnPrimary, width: "100%", background: "#ef4444", marginTop: 8 }}>⏹ Stop</button>
              : <button onClick={startRecording} style={{ ...btnPrimary, width: "100%", background: "#10b981", marginTop: 8 }}>🎙️ Start</button>}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {liveSuggestion && (
              <div style={{ background: "#0f2744", borderRadius: 14, padding: 22 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>💡 Live Suggestion</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "#fff", lineHeight: 1.4 }}>"{liveSuggestion}"</div>
              </div>
            )}
            {liveTranscript && (
              <div style={{ background: "#fff", borderRadius: 14, padding: 22, boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>📝 Live Transcript</div>
                <div style={{ fontSize: 13, color: "#374151", lineHeight: 1.7, maxHeight: 200, overflowY: "auto" }}>{liveTranscript}</div>
              </div>
            )}
            {!liveTranscript && !liveSuggestion && (
              <div style={{ background: "#fff", borderRadius: 14, padding: 40, textAlign: "center", color: "#9ca3af", boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>📡</div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>Live suggestions appear here during your call</div>
                <div style={{ fontSize: 13, marginTop: 6 }}>AI analyses every 10 seconds and gives real-time negotiation tips</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── HISTORY ── */}
      {mode === "history" && (
        <div style={{ display: "grid", gridTemplateColumns: selectedHistory ? "320px 1fr" : "1fr", gap: 20, alignItems: "start" }}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#0f2744", fontFamily: "'Sora', sans-serif" }}>Past Analyses</div>
              <button onClick={loadHistory} style={{ ...btnEdit, fontSize: 12 }}>↻ Refresh</button>
            </div>
            {historyLoading && <div style={{ textAlign: "center", color: "#9ca3af", padding: 40 }}>Loading...</div>}
            {!historyLoading && !history.length && (
              <div style={{ background: "#fff", borderRadius: 14, padding: 40, textAlign: "center", color: "#9ca3af", boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>📭</div>
                <div>No history yet. Upload a call to get started.</div>
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {history.map((h) => {
                const a    = h.analysis || {};
                const sent = SENTIMENT_COLOR[a.sentiment] || SENTIMENT_COLOR.Neutral;
                return (
                  <div key={h.id} onClick={() => setSelectedHistory(h)}
                    style={{ background: selectedHistory?.id === h.id ? "#e8f0fe" : "#fff", borderRadius: 12, padding: "14px 16px", cursor: "pointer", border: `1px solid ${selectedHistory?.id === h.id ? "#1a56db" : "#e5e7eb"}`, boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                      <span style={{ fontSize: 12, color: "#6b7280" }}>{new Date(h.timestamp).toLocaleString()}</span>
                      <span style={{ background: sent.bg, color: sent.text, borderRadius: 6, padding: "1px 8px", fontSize: 11, fontWeight: 700 }}>{sent.icon} {a.sentiment}</span>
                    </div>
                    <div style={{ fontSize: 13, color: "#374151", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {a.summary || "No summary available"}
                    </div>
                    <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 6 }}>
                      {a.objections?.length || 0} objections · {a.next_steps?.length || 0} next steps
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          {selectedHistory && (
            <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#0f2744", fontFamily: "'Sora', sans-serif" }}>Analysis Detail</div>
                <button onClick={() => setSelectedHistory(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#6b7280", fontSize: 18 }}>✕</button>
              </div>
              <AnalysisView data={selectedHistory} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
