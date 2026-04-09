import { useState, useEffect } from "react";
import API from "../utils/api";
import "./Settings.css";

const LANGUAGES = [
  { code:"en-US",  label:"English (US)" },
  { code:"en-IN",  label:"English (India)" },
  { code:"en-GB",  label:"English (UK)" },
  { code:"hi-IN",  label:"Hindi" },
  { code:"ta-IN",  label:"Tamil" },
  { code:"te-IN",  label:"Telugu" },
  { code:"kn-IN",  label:"Kannada" },
  { code:"mr-IN",  label:"Marathi" },
];

const TIMERS = [
  { val:60,  label:"1 minute" },
  { val:90,  label:"1.5 minutes" },
  { val:120, label:"2 minutes (default)" },
  { val:180, label:"3 minutes" },
];

export default function Settings() {
  const [user,    setUser]    = useState(null);
  const [saving,  setSaving]  = useState(false);
  const [saved,   setSaved]   = useState(false);
  const [error,   setError]   = useState("");
  const [form, setForm] = useState({ name:"", preferredLanguage:"en-US", timerDuration:120 });

  useEffect(() => {
    API.get("/user/profile").then(r => {
      setUser(r.data);
      setForm({ name: r.data.name||"", preferredLanguage: r.data.preferredLanguage||"en-US", timerDuration: r.data.timerDuration||120 });
    }).catch(()=>{});
  }, []);

  const save = async () => {
    setSaving(true); setError(""); setSaved(false);
    try {
      const r = await API.put("/user/settings", form);
      const stored = JSON.parse(localStorage.getItem("user")||"{}");
      localStorage.setItem("user", JSON.stringify({ ...stored, name: r.data.name }));
      setSaved(true);
      setTimeout(()=>setSaved(false), 3000);
    } catch(e) {
      setError(e.response?.data?.error || "Failed to save. Try again.");
    } finally { setSaving(false); }
  };

  return (
    <div className="settings-page">
      <div style={{ marginBottom:"2rem" }}>
        <h1 className="page-title">Settings</h1>
        <p className="page-sub">Manage your profile and interview preferences</p>
      </div>

      <div className="settings-sections">

        {/* Profile */}
        <div className="settings-card">
          <div className="settings-card-header">
            <h2 className="settings-card-title">Profile</h2>
            <p className="settings-card-sub">Your name shown across the platform</p>
          </div>
          <div className="settings-field">
            <label>Display name</label>
            <input type="text" value={form.name}
              onChange={e=>setForm({...form,name:e.target.value})}
              placeholder="Your name" />
          </div>
          <div className="settings-field">
            <label>Email address</label>
            <input type="email" value={user?.email||""} disabled className="disabled-input" />
            <span className="field-hint">Email cannot be changed</span>
          </div>
        </div>

        {/* Interview preferences */}
        <div className="settings-card">
          <div className="settings-card-header">
            <h2 className="settings-card-title">Interview Preferences</h2>
            <p className="settings-card-sub">Customise your practice sessions</p>
          </div>

          <div className="settings-field">
            <label>Answer language</label>
            <select value={form.preferredLanguage}
              onChange={e=>setForm({...form,preferredLanguage:e.target.value})}>
              {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
            <span className="field-hint">Used for speech recognition during interviews</span>
          </div>

          <div className="settings-field">
            <label>Timer per question</label>
            <div className="timer-options">
              {TIMERS.map(t => (
                <div key={t.val}
                  className={`timer-option ${form.timerDuration===t.val?"selected":""}`}
                  onClick={()=>setForm({...form,timerDuration:t.val})}>
                  <span className="timer-option-val">{t.val/60 % 1 === 0 ? `${t.val/60}m` : `${t.val}s`}</span>
                  <span className="timer-option-lbl">{t.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Account info */}
        <div className="settings-card">
          <div className="settings-card-header">
            <h2 className="settings-card-title">Account</h2>
          </div>
          <div className="account-row">
            <span className="account-row-label">Member since</span>
            <span className="account-row-value">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"}) : "—"}
            </span>
          </div>
          <div className="account-row">
            <span className="account-row-label">Practice streak</span>
            <span className="account-row-value">🔥 {user?.streak||0} days</span>
          </div>
          <div className="account-row">
            <span className="account-row-label">Badges earned</span>
            <span className="account-row-value">🏅 {user?.badges?.length||0}</span>
          </div>
        </div>

        {/* Save */}
        {error && <div className="settings-error">{error}</div>}
        {saved && <div className="settings-success">✓ Settings saved successfully</div>}

        <div className="settings-actions">
          <button className="btn-primary" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}