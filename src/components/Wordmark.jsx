import { GLYPHS, WORDMARK_WIDTH } from "../lib/wordmark.js";

export default function Wordmark({ className, title = "NEX IT", ...rest }) {
  return (
    <svg viewBox={`0 0 ${WORDMARK_WIDTH} 10`} className={className} role="img" aria-label={title} {...rest}>
      {GLYPHS.map((g, i) => <polygon key={i} data-glyph points={g.pts.map(([x, y]) => `${x + g.x},${10 - y}`).join(" ")} fill={g.tone === "orange" ? "#FF6A00" : "#F5F5F5"} />)}
    </svg>
  );
}
