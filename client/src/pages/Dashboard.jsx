import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../utils/api";
import "./Dashboard.css";

const ROLES = [
  { id:"software-engineer", label:"Software Engineer", icon:"💻", color:"#2563EB", desc:"DSA, system design, OOP" },
  { id:"full-stack",        label:"Full Stack",        icon:"🔗", color:"#0891B2", desc:"React, Node, APIs, DB" },
  { id:"frontend",          label:"Frontend Dev",      icon:"🎨", color:"#7C3AED", desc:"HTML, CSS, JS, React" },
  { id:"backend",           label:"Backend Dev",       icon:"⚙️", color:"#059669", desc:"Node, APIs, databases" },
  { id:"data-analyst",      label:"Data Analyst",      icon:"📊", color:"#D97706", desc:"SQL, Python, BI tools" },
  { id:"product-manager",   label:"Product Manager",   icon:"📈", color:"#2563EB", desc:"Roadmaps, metrics, strategy" },
  { id:"product-designer",  label:"Product Designer",  icon:"✏️", color:"#DB2777", desc:"UX, Figma, research" },
  { id:"devops",            label:"DevOps Engineer",   icon:"🚀", color:"#059669", desc:"Docker, K8s, CI/CD" },
  { id:"cybersecurity",     label:"Cybersecurity",     icon:"🔒", color:"#DC2626", desc:"Security, pen testing" },
  { id:"hr-managerial",     label:"HR / Managerial",   icon:"🤝", color:"#D97706", desc:"Leadership, people ops" },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const user     = JSON.parse(localStorage.getItem("user") || "{}");
  const [stats,  setStats]  = useState(null);
  const [badges, setBadges] = useState({ streak:0, earned:[] });

  useEffect(() => {
    API.get("/progress").then(r=>setStats(r.data)).catch(()=>{});
    API.get("/user/badges").then(r=>setBadges({ streak:r.data.streak||0, earned:(r.data.badges||[]).filter(b=>b.earned) })).catch(()=>{});
  }, []);

  const greeting=()=>{ const h=new Date().getHours(); return h<12?"Good morning":h<17?"Good afternoon":"Good evening"; };

  return (
    <div className="dashboard">
      <div className="dash-header">
        <div>
          <h1 className="dash-greeting">{greeting()}, {user.name?.split(" ")[0]||"there"} 👋</h1>
          <p className="dash-sub">Choose a role below to start your interview session</p>
        </div>
        {/* Streak chip */}
        {badges.streak>0&&(
          <div className="streak-chip-dash">
            <span>🔥</span>
            <div>
              <div className="streak-chip-num">{badges.streak}</div>
              <div className="streak-chip-lbl">day streak</div>
            </div>
          </div>
        )}
      </div>

      {/* Stats */}
      {stats&&(
        <div className="stats-row">
          {[
            {icon:"🎯",label:"Sessions",    value:stats.totalAttempts||0},
            {icon:"⭐",label:"Avg Score",   value:`${stats.avgScore||0}/100`},
            {icon:"🏆",label:"Best Score",  value:`${stats.bestScore||0}/100`},
            {icon:"💬",label:"Words Spoken",value:(stats.totalWords||0).toLocaleString()},
          ].map(s=>(
            <div key={s.label} className="stat-card">
              <div className="stat-icon-wrap">{s.icon}</div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Recent badges */}
      {badges.earned.length>0&&(
        <div className="recent-badges-row">
          <span className="rb-label">Recent badges</span>
          <div className="rb-chips">
            {badges.earned.slice(-4).map(b=>(
              <div key={b.id} className="rb-chip" title={b.name}>
                <span>{b.icon}</span><span>{b.name}</span>
              </div>
            ))}
            {badges.earned.length>4&&(
              <button className="rb-more" onClick={()=>navigate("/badges")}>+{badges.earned.length-4} more</button>
            )}
          </div>
        </div>
      )}

      <div className="section-hd">
        <span className="section-hd-title">Pick your role</span>
        <span className="section-hd-sub">15–20 questions · AI report at the end</span>
      </div>
      <div className="roles-grid">
        {ROLES.map(r=>(
          <div key={r.id} className="role-card" style={{"--role-color":r.color}} onClick={()=>navigate(`/interview/${r.id}`)}>
            <div className="role-card-top">
              <div className="role-icon">{r.icon}</div>
              <div><div className="role-name">{r.label}</div><div className="role-desc">{r.desc}</div></div>
            </div>
            <div className="role-footer">
              <span className="role-q-label">15–20 questions</span>
              <span className="role-start">Start →</span>
            </div>
          </div>
        ))}
      </div>

      <div className="section-hd" style={{marginBottom:"0.9rem"}}><span className="section-hd-title">💡 Tips</span></div>
      <div className="tips-grid">
        <div className="tip-card"><strong>Use the STAR method</strong><p>Structure answers as Situation, Task, Action, Result for behavioral questions.</p></div>
        <div className="tip-card"><strong>Pace yourself</strong><p>120–150 WPM is ideal. Use your timer setting in Settings to adjust difficulty.</p></div>
        <div className="tip-card"><strong>Reduce filler words</strong><p>Pause briefly instead of "um" or "uh" — silence signals confidence.</p></div>
      </div>
    </div>
  );
}