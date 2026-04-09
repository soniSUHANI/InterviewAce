import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../utils/api";
import "./Auth.css";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm]     = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState("");

  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async e => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const res = await API.post("/auth/login", form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.msg || "Login failed. Please try again.");
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand" onClick={() => navigate("/")}>
          <div className="auth-brand-logo">IA</div>
          <span className="auth-brand-name">InterviewAce</span>
        </div>
        <div className="auth-tagline">
          <h2>Master your interview,<br />land your dream job.</h2>
          <p>Thousands of candidates improved their performance with AI-powered practice sessions.</p>
        </div>
        <div className="auth-demo-card">
          <div className="demo-card-label">Last session score</div>
          <div className="demo-score">87<span>/100</span></div>
          <div className="demo-bars">
            {[["Fluency","#2563EB","90%"],["Confidence","#059669","75%"],["Relevance","#D97706","85%"]].map(([l,c,w]) => (
              <div className="demo-bar-row" key={l}>
                <span>{l}</span>
                <div className="demo-track"><div className="demo-fill" style={{ width: w, background: c }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">Sign in to continue your practice journey</p>
          {error && <div className="auth-error">{error}</div>}
          <form onSubmit={onSubmit} className="auth-form">
            <div className="field-group">
              <label>Email address</label>
              <input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={onChange} required />
            </div>
            <div className="field-group">
              <label>Password</label>
              <input type="password" name="password" placeholder="••••••••" value={form.password} onChange={onChange} required />
            </div>
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? "Signing in…" : "Sign in →"}
            </button>
          </form>
          <p className="auth-switch">No account? <Link to="/register">Create one free</Link></p>
        </div>
      </div>
    </div>
  );
}