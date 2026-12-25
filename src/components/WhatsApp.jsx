import { WA } from "../lib/whatsappIcon.js";
import { whatsapp } from "../data/site.js";
import { useStore } from "../lib/store.js";

/* Floating button. Steps aside for the loading page, the intro film and an open service. */
export default function WhatsApp() {
  const show = useStore((s) => s.entered && !s.film && !s.covered);
  return (
    <a href={whatsapp("Hello Nex IT, I would like to know more about your services.")} target="_blank" rel="noopener noreferrer" aria-label="Chat with Nex IT on WhatsApp" inert={!show} className={`wa-float ${show ? "" : "pointer-events-none scale-75 opacity-0"}`}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={WA} /></svg>
    </a>
  );
}
