import { Component, lazy, Suspense, useEffect } from "react";
import { startLenis, buildJourney, goTo, lenis } from "./lib/scroll.js";
import { markSeen, returning, setState, useStore } from "./lib/store.js";
import Loader from "./components/Loader.jsx";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import Film from "./components/Film.jsx";
import About from "./components/About.jsx";
import Services from "./components/Services.jsx";
import Work from "./components/Work.jsx";
import Process from "./components/Process.jsx";
import Team from "./components/Team.jsx";
import Contact from "./components/Contact.jsx";
import WhatsApp from "./components/WhatsApp.jsx";
import Cursor from "./components/Cursor.jsx";
const Experience = lazy(() => import("./three/Experience.jsx"));

/* If WebGL is missing or crashes, the site still works on a plain dark background. */
class Guard extends Component {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  componentDidCatch(e) { console.error(e); setState({ ready: true, failed: true, progress: 1 }); }
  render() { return this.state.broken ? null : this.props.children; }
}

export default function App() {
  const film = useStore((s) => s.film), failed = useStore((s) => s.failed), entered = useStore((s) => s.entered);
  useEffect(() => { const a = startLenis(), b = buildJourney(); if (returning) lenis?.start(); return () => { b(); a(); }; }, []);
  useEffect(() => { if (entered) markSeen(); if (entered && location.hash && document.getElementById(location.hash.slice(1))) goTo(location.hash, returning); }, [entered]);
  return (
    <>
      {(failed || returning) && <div className="fixed inset-0 z-0 bg-navy bg-[url(/images/city.webp)] bg-cover bg-[position:68%_50%]" aria-hidden="true" />}
      {!failed && <Guard><Suspense><Experience /></Suspense></Guard>}
      <Navbar />
      <main className="relative z-10">
        <Hero />
        <div inert={film} className={`transition-opacity duration-700 ${film ? "opacity-0" : ""}`}><About /><Services /><Work /><Process /><Team /><Contact /></div>
      </main>
      <WhatsApp />
      <Film />
      {!returning && <Loader />}
      <Cursor />
    </>
  );
}
