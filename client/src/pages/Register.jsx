import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../utils/api";
import "./Auth.css";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm]     = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState("");

  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async e => {
    e.preventDefault(); setError("");
    if (form.password.length < 6) return setError("Password must be at least 6 characters.");
    setLoading(true);
    try {
      const res = await API.post("/auth/register", form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.msg || "Registration failed. Please try again.");
    } finally { setLoading(false); }
  };

  const strength = form.password.length === 0 ? 0 : form.password.length < 6 ? 1 : form.password.length < 10 ? 2 : 3;
  const strColor  = ["#E5E7EB","#DC2626","#D97706","#059669"][strength];
  const strLabel  = ["","Weak","Good","Strong"][strength];

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand" onClick={() => navigate("/")}>
          <div className="auth-brand-logo">IA</div>
          <span className="auth-brand-name">InterviewAce</span>
        </div>
        <div className="auth-tagline">
          <h2>Start your journey to interview success.</h2>
          <p>Free forever. No credit card required. Practice as many sessions as you want.</p>
        </div>
        <div className="auth-perks">
          {["Unlimited practice sessions","AI speech analysis","10 role categories","Score trends & progress"].map(p => (
            <div className="perk-row" key={p}>
              <div className="perk-check">✓</div>
              <span>{p}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <h1 className="auth-title">Create your account</h1>
          <p className="auth-subtitle">Free to join. Start practicing today.</p>
          {error && <div className="auth-error">{error}</div>}
          <form onSubmit={onSubmit} className="auth-form">
            <div className="field-group">
              <label>Full name</label>
              <input type="text" name="name" placeholder="Alex Johnson" value={form.name} onChange={onChange} required />
            </div>
            <div className="field-group">
              <label>Email address</label>
              <input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={onChange} required />
            </div>
            <div className="field-group">
              <label>Password</label>
              <input type="password" name="password" placeholder="Min. 6 characters" value={form.password} onChange={onChange} required />
              {form.password.length > 0 && (
                <div className="strength-row">
                  {[1,2,3].map(i => (
                    <div key={i} className="str-bar" style={{ background: i <= strength ? strColor : "#E5E7EB" }} />
                  ))}
                  <span className="str-label" style={{ color: strColor }}>{strLabel}</span>
                </div>
              )}
            </div>
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? "Creating account…" : "Create account →"}
            </button>
          </form>
          <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
}