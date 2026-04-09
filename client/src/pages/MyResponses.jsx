import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../utils/api";
import FillerHighlight from "../components/FillerHighlight";
import "./MyResponses.css";

const scoreColor = s => s >= 80 ? "#059669" : s >= 60 ? "#D97706" : "#DC2626";

export default function MyResponses() {
  const [responses, setResponses] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState("all");
  const [expanded, setExpanded]   = useState(null);
  const [showFiller, setShowFiller] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    API.get("/responses")
      .then(r => setResponses(r.data.responses || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async id => {
    if (!window.confirm("Delete this response?")) return;
    try {
      await API.delete(`/responses/${id}`);
      setResponses(p => p.filter(r => r._id !== id));
    } catch { alert("Failed to delete."); }
  };

  const roles    = ["all", ...new Set(responses.map(r => r.role).filter(Boolean))];
  const filtered = filter === "all" ? responses : responses.filter(r => r.role === filter);

  if (loading) return (
    <div className="responses-page">
      <div className="loading-state"><div className="spinner"/><p>Loading responses…</p></div>
    </div>
  );

  return (
    <div className="responses-page">
      <div style={{ marginBottom: "1.5rem" }}>
        <h1 className="page-title">My Responses</h1>
        <p className="page-sub">{responses.length} saved response{responses.length !== 1 ? "s" : ""}</p>
      </div>

      {responses.length === 0 ? (
        <div className="empty-card">
          <span className="empty-icon">🗂️</span>
          <h3>No responses yet</h3>
          <p>Complete interview sessions to see your saved answers here.</p>
          <button className="btn-primary" onClick={() => navigate("/dashboard")}>Start a session →</button>
        </div>
      ) : (
        <>
          <div className="filter-tabs">
            {roles.map(r => (
              <button
                key={r}
                className={`filter-tab ${filter === r ? "active" : ""}`}
                onClick={() => setFilter(r)}
              >
                {r === "all" ? "All Roles" : r}
              </button>
            ))}
          </div>

          <div className="responses-list">
            {filtered.map(r => (
              <div key={r._id} className="response-card">
                <div
                  className="response-header"
                  onClick={() => setExpanded(expanded === r._id ? null : r._id)}
                >
                  <div className="response-meta">
                    <span className="response-role">{r.role || "Unknown Role"}</span>
                    <span className="response-date">
                      {new Date(r.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric", month: "short", year: "numeric"
                      })}
                    </span>
                  </div>
                  <div className="response-scores">
                    {[["Score", r.score], ["Fluency", r.fluency], ["Relev.", r.relevanceScore]].map(([l, v]) => (
                      <div key={l} className="score-pill">
                        <span className="score-num" style={{ color: scoreColor(v || 0) }}>
                          {v || 0}{l === "Relev." ? "%" : ""}
                        </span>
                        <span className="score-lbl">{l}</span>
                      </div>
                    ))}
                  </div>
                  <span className="expand-icon">{expanded === r._id ? "▲" : "▼"}</span>
                </div>

                {expanded === r._id && (
                  <div className="response-body">
                    <div className="metrics-strip">
                      {[
                        ["Words",      r.wordCount     || 0],
                        ["Fillers",    r.fillerCount   || 0],
                        ["WPM",        r.speakingSpeed || 0],
                        ["Confidence", r.confidence    ?? 0],
                      ].map(([l, v]) => (
                        <div key={l} className="mini-metric">
                          <span>{v}</span><label>{l}</label>
                        </div>
                      ))}
                    </div>

                    {r.feedback && (
                      <div className="feedback-block">
                        <h4>Feedback</h4>
                        <p>{r.feedback}</p>
                      </div>
                    )}

                    {r.transcript && (
                      <div className="transcript-block">
                        <div className="transcript-block-header">
                          <h4>Transcript</h4>
                          <button
                            className="filler-toggle"
                            onClick={() =>
                              setShowFiller(p => ({ ...p, [r._id]: !p[r._id] }))
                            }
                          >
                            {showFiller[r._id] ? "Hide" : "Highlight"} filler words
                          </button>
                        </div>
                        <p>
                          {showFiller[r._id]
                            ? <FillerHighlight text={r.transcript} />
                            : r.transcript}
                        </p>
                      </div>
                    )}

                    <div className="response-actions">
                      <button className="delete-btn" onClick={() => handleDelete(r._id)}>
                        🗑 Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}