import { useEffect, useRef, useState } from "react";
import { useShowreel } from "./ShowreelModal";
import { asset } from "../utils/asset";

// Full-screen hero: a silent loop cut from the showreel
// (public/videos/hero-loop.mp4) fills the page, with the intro text on top.
export default function Hero() {
  const openShowreel = useShowreel();
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  // Reduced-motion visitors get the still frame instead of the moving loop.
  const [still, setStill] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const update = () => setStill(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  // pause the loop once the hero is scrolled away (saves battery + CPU)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || still) return;
    const io = new IntersectionObserver(([e]) => {
      const v = videoRef.current;
      if (!v) return;
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [still]);

  return (
    <section id="home" className="hero" ref={sectionRef}>
      {still ? (
        <img className="hero-bg" src={asset("/thumbnails/hero-loop.webp")} alt="" />
      ) : (
        <video
          ref={videoRef}
          className="hero-bg"
          src={asset("/videos/hero-loop.mp4")}
          poster={asset("/thumbnails/hero-loop.webp")}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        />
      )}
      <div className="hero-shade" aria-hidden="true" />

      <span className="hero-rec" aria-hidden="true">
        <span className="hero-rec-dot" /> Showreel 2026
      </span>

      <div className="container hero-inner">
        <div className="hero-copy reveal">
          <span className="badge">
            <span className="badge-dot" /> Available for hire · Kuala Lumpur
          </span>
          <p className="hero-name">
            Video Editor <span>·</span> Content Creator <span>·</span> AI Visual Creator
          </p>
          <h1>
            Loh Jinn <span className="gradient-text">Yip</span>
          </h1>
          <p className="tagline">
            Commercial videos, social media ads, product demos and AI-generated
            visuals, from storyboard to final delivery. Currently editing at
            Crave Asia.
          </p>
          <div className="hero-cta">
            <button type="button" className="btn btn-primary" onClick={openShowreel}>
              Play Showreel
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
            </button>
            <a href="#work" className="btn btn-ghost">
              View Work
              <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </a>
            {/* Auto-downloads the PDF at public/resume/. */}
            <a
              href={asset("/resume/Loh%20Jinn%20Yip%20Portfolio.pdf")}
              className="btn btn-ghost"
              download="Loh Jinn Yip Portfolio.pdf"
            >
              Download Resume
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16" /></svg>
            </a>
          </div>
        </div>
      </div>

    </section>
  );
}
