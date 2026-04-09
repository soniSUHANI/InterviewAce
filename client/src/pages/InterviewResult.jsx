import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../utils/api";
import "./InterviewResult.css";

const getGrade = s => {
  if (s>=90) return { label:"A+", color:"#059669" };
  if (s>=80) return { label:"A",  color:"#2563EB" };
  if (s>=70) return { label:"B+", color:"#0891B2" };
  if (s>=60) return { label:"B",  color:"#D97706" };
  return           { label:"C",  color:"#DC2626" };
};

const MiniBar = ({ value, color }) => (
  <div className="mini-bar-wrap">
    <div className="mini-bar-track"><div className="mini-bar-fill" style={{ width:`${Math.min(value,100)}%`, background:color }} /></div>
    <span className="mini-bar-val">{value}</span>
  </div>
);

export default function InterviewResult() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    API.get("/responses").then(res => {
      const all = res.data.responses || [];
      const grouped = {};
      all.forEach(r => {
        const role = r.role || "Unknown";
        if (!grouped[role]) grouped[role] = [];
        grouped[role].push(r);
      });
      const avg = (arr, key) => Math.round(arr.reduce((s,r) => s+(r[key]||0),0)/arr.length);
      const summaries = Object.entries(grouped).map(([role, resps]) => ({
        role, count: resps.length,
        avgScore:      avg(resps,"score"),
        avgFluency:    avg(resps,"fluency"),
        avgConfidence: avg(resps,"confidence"),
        avgRelevance:  avg(resps,"relevanceScore"),
        bestScore:     Math.max(...resps.map(r=>r.score||0)),
        lastSession:   resps.sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt))[0].createdAt,
      }));
      setResults(summaries.sort((a,b)=>b.avgScore-a.avgScore));
    }).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  if (loading) return <div className="results-page"><div className="loading-state"><div className="spinner"/><p>Loading results…</p></div></div>;

  return (
    <div className="results-page">
      <div style={{ marginBottom:"1.5rem" }}>
        <h1 className="page-title">Interview Results</h1>
        <p className="page-sub">Performance summary by role</p>
      </div>

      {results.length === 0 ? (
        <div className="empty-card">
          <span className="empty-icon">🏆</span>
          <h3>No results yet</h3>
          <p>Complete interview sessions to see your results here.</p>
          <button className="btn-primary" onClick={()=>navigate("/dashboard")}>Start practicing →</button>
        </div>
      ) : (
        <>
          <div className="top-performer-card">
            <div className="top-left">
              <div className="top-eyebrow">🏆 Best performance</div>
              <div className="top-role">{results[0].role}</div>
              <div className="top-sessions">{results[0].count} session{results[0].count!==1?"s":""} completed</div>
            </div>
            <div className="top-score-wrap">
              <div className="top-score">{results[0].avgScore}<span>/100</span></div>
              <div className="top-grade">Grade: {getGrade(results[0].avgScore).label}</div>
            </div>
          </div>

          <div className="table-card">
            <table className="results-table">
              <thead>
                <tr>
                  <th>Role</th><th>Sessions</th><th>Grade</th>
                  <th>Avg Score</th><th>Fluency</th><th>Confidence</th><th>Relevance</th><th>Best</th>
                </tr>
              </thead>
              <tbody>
                {results.map(r => {
                  const g = getGrade(r.avgScore);
                  return (
                    <tr key={r.role}>
                      <td className="role-cell">{r.role}</td>
                      <td style={{textAlign:"center"}}>{r.count}</td>
                      <td style={{textAlign:"center"}}>
                        <span className="grade-badge" style={{color:g.color,borderColor:g.color}}>{g.label}</span>
                      </td>
                      <td><MiniBar value={r.avgScore}      color="#2563EB" /></td>
                      <td><MiniBar value={r.avgFluency}    color="#0891B2" /></td>
                      <td><MiniBar value={r.avgConfidence} color="#059669" /></td>
                      <td><MiniBar value={r.avgRelevance}  color="#D97706" /></td>
                      <td style={{textAlign:"center"}}><span className="best-badge">{r.bestScore}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="action-row">
            <button className="btn-primary"    onClick={()=>navigate("/dashboard")}>Practice more →</button>
            <button className="btn-secondary"  onClick={()=>navigate("/progress")}>View progress</button>
          </div>
        </>
      )}
    </div>
  );
}