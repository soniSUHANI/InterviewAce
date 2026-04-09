import { useEffect, useState } from "react";
import "./BadgeToast.css";

/**
 * Usage: <BadgeToast badges={newBadges} onDone={() => {}} />
 * newBadges: [{ id, name, icon }]
 */
export default function BadgeToast({ badges = [], onDone }) {
  const [visible, setVisible] = useState(false);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (badges.length === 0) return;
    setVisible(true); setCurrent(0);
  }, [badges]);

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => {
      if (current + 1 < badges.length) { setCurrent(c => c + 1); }
      else { setVisible(false); onDone?.(); }
    }, 3200);
    return () => clearTimeout(t);
  }, [visible, current]); // eslint-disable-line

  if (!visible || !badges[current]) return null;
  const b = badges[current];

  return (
    <div className="badge-toast">
      <div className="bt-icon">{b.icon}</div>
      <div className="bt-content">
        <div className="bt-title">Badge unlocked!</div>
        <div className="bt-name">{b.name}</div>
      </div>
      <button className="bt-close" onClick={() => setVisible(false)}>✕</button>
    </div>
  );
}