import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../utils/api";
import "./Progress.css";

export default function Progress() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate              = useNavigate();

  useEffect(() => {
    API.get("/progress").then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="progress-page"><div className="loading-state"><div className="spinner" /><p>Loading progress…</p></div></div>;

  if (!data || !data.totalAttempts) return (
    <div className="progress-page">
      <div style={{ marginBottom:"1.5rem" }}><h1 className="page-title">Your Progress</h1></div>
      <div className="empty-card">
        <div className="empty-icon">📊</div>
        <h3>No sessions yet</h3>
        <p>Complete at least one interview session to see your progress here.</p>
        <button className="btn-primary" onClick={() => navigate("/dashboard")}>Start practicing →</button>
      </div>
    </div>
  );

  const SUMMARY = [
    { icon:"🎯", label:"Sessions",    value: data.totalAttempts,              color:"#2563EB" },
    { icon:"⭐", label:"Avg Score",   value: `${data.avgScore}/100`,           color:"#D97706" },
    { icon:"🏆", label:"Best Score",  value: `${data.bestScore}/100`,          color:"#059669" },
    { icon:"💧", label:"Avg Fluency", value: `${data.avgFluency || 0}%`,       color:"#0891B2" },
    { icon:"💬", label:"Words Spoken",value: data.totalWords.toLocaleString(), color:"#7C3AED" },
  ];

  const DIST = [
    { range:"90–100", label:"Excellent", color:"#059669" },
    { range:"75–89",  label:"Good",      color:"#2563EB" },
    { range:"60–74",  label:"Average",   color:"#D97706" },
    { range:"<60",    label:"Needs Work",color:"#DC2626" },
  ];

  return (
    <div className="progress-page">
      <div style={{ marginBottom:"1.5rem" }}>
        <h1 className="page-title">Your Progress</h1>
        <p className="page-sub">Last session: {data.lastAttempt ? new Date(data.lastAttempt).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}) : "—"}</p>
      </div>

      <div className="summary-grid">
        {SUMMARY.map(s => (
          <div key={s.label} className="sum-card" style={{ "--card-color": s.color }}>
            <span className="sum-icon">{s.icon}</span>
            <span className="sum-value">{s.value}</span>
            <span className="sum-label">{s.label}</span>
          </div>
        ))}
      </div>

      {data.scoreTrend?.length > 1 && (
        <div className="chart-section">
          <div className="chart-title">Score trend</div>
          <div className="bar-chart">
            {data.scoreTrend.slice(-14).map((s,i) => (
              <div key={i} className="bar-col">
                <div className="bar-wrap">
                  <div className="bar-fill" style={{ height:`${s.score}%` }} title={`${s.score}/100`} />
                </div>
                <span className="bar-lbl">{s.date}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="chart-section">
        <div className="chart-title">Score distribution</div>
        <div className="distribution">
          {DIST.map(d => {
            const count = (data.scoreTrend || []).filter(s =>
              d.range==="90–100" ? s.score>=90 :
              d.range==="75–89"  ? s.score>=75&&s.score<90 :
              d.range==="60–74"  ? s.score>=60&&s.score<75 : s.score<60
            ).length;
            const pct = data.totalAttempts>0 ? Math.round((count/data.totalAttempts)*100) : 0;
            return (
              <div key={d.range} className="dist-row">
                <span className="dist-range">{d.range}</span>
                <div className="dist-track"><div className="dist-fill" style={{ width:`${pct}%`, background:d.color }} /></div>
                <span className="dist-count">{count} ({pct}%)</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}