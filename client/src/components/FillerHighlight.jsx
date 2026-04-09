/**
 * Highlights filler words inside a transcript string.
 * Usage: <FillerHighlight text={transcript} />
 */
const FILLERS = ["um","uh","like","basically","you know","so","okay","actually","right","literally","kind of","sort of"];

export default function FillerHighlight({ text }) {
  if (!text) return <span style={{ color: "var(--text-muted)", fontStyle:"italic" }}>No answer recorded.</span>;

  // Build regex from filler list (longest first to avoid partial matches)
  const sorted  = [...FILLERS].sort((a,b) => b.length - a.length);
  const pattern = new RegExp(`\\b(${sorted.map(w=>w.replace(/\s+/g,"\\s+")).join("|")})\\b`, "gi");

  const parts   = [];
  let last = 0, match;
  pattern.lastIndex = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) parts.push({ type:"text",  val: text.slice(last, match.index) });
    parts.push({ type:"filler", val: match[0] });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ type:"text", val: text.slice(last) });

  return (
    <span>
      {parts.map((p, i) =>
        p.type === "filler"
          ? <mark key={i} style={{
              background:"#FEF3C7", color:"#92400E",
              borderRadius:"3px", padding:"0 2px",
              fontWeight:600
            }}>{p.val}</mark>
          : <span key={i}>{p.val}</span>
      )}
    </span>
  );
}