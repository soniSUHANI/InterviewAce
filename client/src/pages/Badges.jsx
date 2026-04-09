import { useState, useEffect } from "react";
import API from "../utils/api";
import "./Badges.css";

export default function Badges() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/user/badges").then(r => setData(r.data)).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  if (loading) return (
    <div className="badges-page">
      <div className="badges-loading"><div className="spinner"/><p>Loading badges…</p></div>
    </div>
  );

  const earned   = data?.badges?.filter(b => b.earned)  || [];
  const locked   = data?.badges?.filter(b => !b.earned) || [];
  const streak   = data?.streak || 0;

  return (
    <div className="badges-page">
      <div className="badges-header">
        <div>
          <h1 className="page-title">Achievements</h1>
          <p className="page-sub">{earned.length} of {data?.badges?.length} badges unlocked</p>
        </div>
        <div className="streak-chip">
          <span className="streak-flame">🔥</span>
          <div>
            <div className="streak-num">{streak}</div>
            <div className="streak-lbl">day streak</div>
          </div>
        </div>
      </div>

      {/* progress bar */}
      <div className="badges-progress-wrap">
        <div className="badges-progress-bar">
          <div className="badges-progress-fill"
            style={{ width: `${Math.round((earned.length/(data?.badges?.length||1))*100)}%` }} />
        </div>
        <span className="badges-progress-label">
          {Math.round((earned.length/(data?.badges?.length||1))*100)}% complete
        </span>
      </div>

      {earned.length > 0 && (
        <>
          <h2 className="badge-section-title">Unlocked</h2>
          <div className="badges-grid">
            {earned.map(b => (
              <div key={b.id} className="badge-card earned">
                <div className="badge-icon">{b.icon}</div>
                <div className="badge-name">{b.name}</div>
                <div className="badge-desc">{b.desc}</div>
                <div className="badge-date">
                  {b.earnedAt ? new Date(b.earnedAt).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}) : ""}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <h2 className="badge-section-title" style={{ marginTop: earned.length ? "2rem" : 0 }}>Locked</h2>
      <div className="badges-grid">
        {locked.map(b => (
          <div key={b.id} className="badge-card locked">
            <div className="badge-icon locked-icon">{b.icon}</div>
            <div className="badge-name">{b.name}</div>
            <div className="badge-desc">{b.desc}</div>
            <div className="badge-locked-label">🔒 Not yet earned</div>
          </div>
        ))}
      </div>
    </div>
  );
}