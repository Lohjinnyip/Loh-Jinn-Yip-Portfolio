import { useEffect, useRef, useState } from "react";
import { COMPANIES, PROJECTS } from "../data/projects";
import VideoModal from "./VideoModal";
import { asset, posterFor } from "../utils/asset";

// Full-screen spotlight for the single best piece. Change FEATURED_ID to swap it.
const FEATURED_ID = "ca-4d-cinematic";

export default function FeaturedFilm() {
  const project = PROJECTS.find((p) => p.id === FEATURED_ID);
  const company = COMPANIES.find((c) => c.id === project?.company);
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [near, setNear] = useState(false); // about a screen away: start loading
  const [muted, setMuted] = useState(true);
  const [open, setOpen] = useState(false);

  // play only while the section is on screen (and no popup is open)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold: 0.35,
    });
    io.observe(el);
    const arm = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setNear(true);
      arm.disconnect();
    }, { rootMargin: "100% 0px" });
    arm.observe(el);
    return () => {
      io.disconnect();
      arm.disconnect();
    };
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (inView && !open) v.play().catch(() => {});
    else v.pause();
  }, [inView, open]);

  if (!project) return null;

  return (
    <section id="featured" className={`featured${inView ? " is-live" : ""}`} ref={sectionRef}>
      <video
        ref={videoRef}
        className="featured-video"
        src={asset(project.videoFile)}
        poster={asset(project.thumbnail || posterFor(project.videoFile))}
        muted={muted}
        loop
        playsInline
        preload={near ? "auto" : "none"}
        aria-hidden="true"
      />
      <div className="featured-shade" aria-hidden="true" />

      <div className="container featured-inner">
        <div className="featured-copy reveal">
          <p className="eyebrow">Featured film</p>
          <h2 className="featured-title">{project.title}</h2>
          <p className="featured-desc">
            A wordless film that shows what Crave 4D does to a room. It opens on
            an empty, dark dining hall and builds, cut by cut, into full
            projection: enchanted forests across the table, oceans under the
            guests' feet, light that follows people as they walk. Thirty-six
            seconds, no voiceover, made so a venue owner can picture their own
            space transformed.
          </p>
          <dl className="featured-meta">
            <div><dt>Client</dt><dd>{company?.name}</dd></div>
            <div><dt>Role</dt><dd>{project.role}</dd></div>
            <div><dt>Tools</dt><dd>{project.tools?.join(", ")}</dd></div>
            <div><dt>Year</dt><dd>{project.year}</dd></div>
          </dl>
          <div className="featured-cta">
            <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>
              Watch with sound
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setMuted((m) => !m)}
              aria-pressed={!muted}
            >
              {muted ? "Unmute" : "Mute"}
              {muted ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="m23 9-6 6M17 9l6 6" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /></svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <VideoModal
          project={project}
          companyName={company?.name}
          onClose={() => setOpen(false)}
          hasPrev={false}
          hasNext={false}
          startTime={videoRef.current?.currentTime || 0}
          onPrev={() => {}}
          onNext={() => {}}
        />
      )}
    </section>
  );
}
