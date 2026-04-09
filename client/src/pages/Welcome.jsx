import { useNavigate } from "react-router-dom";
import "./Welcome.css";

const ROLES = [
  { icon: "💻", label: "Software Engineer" }, { icon: "🔗", label: "Full Stack" },
  { icon: "🎨", label: "Frontend Dev" },      { icon: "⚙️", label: "Backend Dev" },
  { icon: "📊", label: "Data Analyst" },      { icon: "📈", label: "Product Manager" },
  { icon: "✏️", label: "Product Designer" },  { icon: "🚀", label: "DevOps" },
  { icon: "🔒", label: "Cybersecurity" },     { icon: "🤝", label: "HR / Managerial" },
];

const FEATURES = [
  { icon: "🎙️", title: "Voice Analysis", desc: "Real-time speech transcription with pace, fluency and filler-word metrics." },
  { icon: "🧠", title: "AI Scoring",     desc: "Confidence, relevance and overall scores calculated for every answer." },
  { icon: "📊", title: "Progress Charts",desc: "Track score trends, grade history and personal bests over time." },
  { icon: "🎯", title: "Role Questions", desc: "15–20 curated questions per role, tagged by difficulty." },
  { icon: "🏁", title: "End-of-interview Report", desc: "Full breakdown across every question after finishing the session." },
  { icon: "🏅", title: "Letter Grades",  desc: "A+ to C letter grades per question and for the overall interview." },
];

export default function Welcome() {
  const navigate = useNavigate();
  return (
    <div className="welcome-page">
      <nav className="welcome-nav">
        <div className="nav-brand">
          <div className="brand-logo">IA</div>
          <span className="brand-name">InterviewAce</span>
        </div>
        <div className="nav-links">
          <button className="btn-ghost" onClick={() => navigate("/login")}>Sign in</button>
          <button className="btn-primary" onClick={() => navigate("/register")}>Get started free</button>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-eyebrow">
          <span className="hero-eyebrow-dot" />
          AI-powered interview coaching
        </div>
        <h1 className="hero-title">
          Practice smarter.<br />
          <span>Ace your interview.</span>
        </h1>
        <p className="hero-sub">
          Speak your answers out loud, get instant AI feedback on fluency, confidence
          and relevance — then track your improvement over time.
        </p>
        <div className="hero-actions">
          <button className="hero-cta" onClick={() => navigate("/register")}>Start practicing free →</button>
          <button className="hero-outline" onClick={() => navigate("/login")}>Sign in</button>
        </div>
        <div className="stats-bar">
          <div className="stat-item"><span className="stat-num">10</span><span className="stat-lbl">Roles covered</span></div>
          <div className="stat-sep" />
          <div className="stat-item"><span className="stat-num">150+</span><span className="stat-lbl">Questions</span></div>
          <div className="stat-sep" />
          <div className="stat-item"><span className="stat-num">4</span><span className="stat-lbl">AI metrics per answer</span></div>
          <div className="stat-sep" />
          <div className="stat-item"><span className="stat-num">Free</span><span className="stat-lbl">Always</span></div>
        </div>
      </section>

      <div className="roles-strip">
        <p className="roles-strip-label">Practice for any role</p>
        <div className="roles-list">
          {ROLES.map(r => (
            <div key={r.label} className="role-chip">
              <span style={{ fontSize: 14 }}>{r.icon}</span>
              <span>{r.label}</span>
            </div>
          ))}
        </div>
      </div>

      <section className="features-section">
        <div className="section-header">
          <p className="section-eyebrow">Features</p>
          <h2 className="section-title">Everything you need to prepare</h2>
          <p className="section-sub">No coaches, no scheduling — practice on your own terms.</p>
        </div>
        <div className="features-grid">
          {FEATURES.map(f => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-section">
        <h2>Ready to land your dream role?</h2>
        <p>Join thousands of candidates who improved with InterviewAce. Free, forever.</p>
        <button className="btn-primary" style={{ fontSize: "1rem", padding: "0.85rem 2.2rem" }} onClick={() => navigate("/register")}>
          Create free account →
        </button>
      </section>

      <footer className="welcome-footer">
        © 2025 InterviewAce — Built to help you succeed.
      </footer>
    </div>
  );
}