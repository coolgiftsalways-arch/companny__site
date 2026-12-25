/* The Nex IT logo: symbol and name side by side for bars, or the large name for the opening screen. */
export default function Wordmark({ className = "", big = false }) {
  if (big) return <span data-glyph className={`shine ${className}`} style={{ "--logo": "url(/images/logo-word.webp)" }}><img src="/images/logo-word.webp" width="1280" height="329" alt="Nex IT" className="block w-full" /></span>;
  return <span className={`flex items-center gap-2.5 ${className}`}><img src="/images/logo-mark-small.webp" width="132" height="129" alt="" className="h-full w-auto" /><img src="/images/logo-word-small.webp" width="360" height="93" alt="" className="h-[52%] w-auto" /></span>;
}
