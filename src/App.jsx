import { Component, lazy, Suspense, useEffect } from "react";
import { startLenis, buildJourney, goTo } from "./lib/scroll.js";
import { setState, useStore } from "./lib/store.js";
import Loader from "./components/Loader.jsx";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import Film from "./components/Film.jsx";
import About from "./components/About.jsx";
import Services from "./components/Services.jsx";
import Work from "./components/Work.jsx";
import Process from "./components/Process.jsx";
import Contact from "./components/Contact.jsx";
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
  useEffect(() => { const a = startLenis(), b = buildJourney(); return () => { b(); a(); }; }, []);
  useEffect(() => { if (entered && location.hash && document.getElementById(location.hash.slice(1))) goTo(location.hash); }, [entered]);
  return (
    <>
      {!failed && <Guard><Suspense><Experience /></Suspense></Guard>}
      <Navbar />
      <main className="relative z-10">
        <Hero />
        <div inert={film} className={`transition-opacity duration-700 ${film ? "opacity-0" : ""}`}><About /><Services /><Work /><Process /><Contact /></div>
      </main>
      <Film />
      <Loader />
      <Cursor />
    </>
  );
}
