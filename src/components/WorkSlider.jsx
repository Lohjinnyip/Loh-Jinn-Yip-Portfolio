import { useEffect, useMemo, useRef, useState } from "react";
import { COMPANIES, PROJECTS, isAI } from "../data/projects";
import VideoModal from "./VideoModal";
import { asset, posterFor } from "../utils/asset";

// The projects in the 3D slider, in order. Edit this list to change it.
// Strongest first, then alternating 16:9 / 9:16 and type of work for rhythm.
const SLIDE_IDS = [
  // 16:9 landscape first
  "p1", // Melaka River of Time: trailer
  "ca-aig", // AIG Trailer: 3D animated trailer
  "ca-qsentry-cinematic", // cinematic brand film
  "ca-qiby", // concept film
  "ca-qsentry-ai-smart", // motion-graphics explainer
  "ca-productviu", // product showcase
  "ca-accessneo", // cinematic visitor journey
  // 9:16 vertical at the back
  "ca-qbot-qsentry-qstudio", // vertical social ad
  "ca-hideout", // vertical promo teaser
];

// How much page scroll (in viewport heights) moves the slider by one card.
const SCROLL_PER_SLIDE = 0.75;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export default function WorkSlider() {
  const slides = useMemo(
    () => SLIDE_IDS.map((id) => PROJECTS.find((p) => p.id === id)).filter(Boolean),
    []
  );
  const companyById = useMemo(
    () => Object.fromEntries(COMPANIES.map((c) => [c.id, c])),
    []
  );
  const n = slides.length;

  const sectionRef = useRef(null);
  const cardRefs = useRef([]);
  const videoRefs = useRef([]);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [armed, setArmed] = useState(false); // close enough to start loading videos
  const [openIndex, setOpenIndex] = useState(-1);

  // ---- scroll → slider position, eased each frame; transforms set directly
  //      on the DOM so scrolling never re-renders React ----
  useEffect(() => {
    let target = 0;
    let pos = 0;
    let raf = 0;
    let lastActive = -1;

    const readTarget = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const range = el.offsetHeight - window.innerHeight;
      const p = range > 0 ? clamp(-rect.top / range, 0, 1) : 0;
      target = p * (n - 1);
    };

    const layout = () => {
      const w = window.innerWidth;
      const mobile = w < 760;
      const spacing = mobile ? w * 0.62 : Math.min(w * 0.34, 520);
      const maxAngle = mobile ? 28 : 48;
      for (let i = 0; i < n; i++) {
        const card = cardRefs.current[i];
        if (!card) continue;
        const d = i - pos;
        const ad = Math.abs(d);
        const x = d * spacing;
        const z = -Math.min(ad, 3) * (mobile ? 160 : 260);
        const ry = clamp(-d * maxAngle, -maxAngle, maxAngle);
        const s = 1 - Math.min(ad, 2) * 0.08;
        card.style.transform = `translate(-50%, -50%) translate3d(${x}px, 0, ${z}px) rotateY(${ry}deg) scale(${s})`;
        card.style.opacity = String(clamp(1.35 - ad * 0.45, 0, 1));
        card.style.zIndex = String(100 - Math.round(ad * 10));
        card.style.filter = ad > 0.5 ? `brightness(${clamp(1 - ad * 0.35, 0.35, 1)})` : "";
        card.style.pointerEvents = ad > 2.5 ? "none" : "";
      }
      const a = clamp(Math.round(pos), 0, n - 1);
      if (a !== lastActive) {
        lastActive = a;
        setActive(a);
      }
    };

    const tick = () => {
      const diff = target - pos;
      pos = Math.abs(diff) < 0.001 ? target : pos + diff * 0.12;
      layout();
      raf = Math.abs(target - pos) > 0.0005 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      readTarget();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    readTarget();
    pos = target;
    layout();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      cancelAnimationFrame(raf);
    };
  }, [n]);

  // is the pinned stage on screen?
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold: 0.01,
    });
    io.observe(el);
    // load videos only once the section is about one screen away
    const arm = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setArmed(true);
      arm.disconnect();
    }, { rootMargin: "100% 0px" });
    arm.observe(el);
    return () => {
      io.disconnect();
      arm.disconnect();
    };
  }, []);

  // autoplay the centre card only; pause the rest (and everything while a
  // popup is open or the section is off screen)
  const shownRef = useRef(-1); // card currently on show, -1 when off screen
  useEffect(() => {
    // arriving at a card (not closing its popup) restarts it at its chosen shot
    const shown = inView ? active : -1;
    const arrived = shown !== shownRef.current;
    shownRef.current = shown;
    videoRefs.current.forEach((v, i) => {
      if (!v) return;
      if (i === active && inView && openIndex < 0) {
        const start = slides[i].previewStart;
        if (arrived && start && v.readyState > 0 && Math.abs(v.currentTime - start) > 0.1) {
          v.currentTime = start;
        }
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
  }, [active, inView, openIndex, armed, slides]);

  // click a side card → scroll the page until that card is centred
  const goTo = (i) => {
    const el = sectionRef.current;
    if (!el) return;
    const range = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (n > 1 ? (i / (n - 1)) * range : 0), behavior: "smooth" });
  };

  const cur = slides[active];
  const curCompany = cur ? companyById[cur.company] : null;
  const openProject = openIndex >= 0 ? slides[openIndex] : null;

  return (
    <section
      id="work"
      className="slider"
      ref={sectionRef}
      style={{ height: `calc(100vh + ${(n - 1) * SCROLL_PER_SLIDE * 100}vh)` }}
    >
      <div className="slider-sticky">
        <div className="slider-head container">
          <p className="eyebrow">Selected work</p>
          <span className="slider-count">
            {String(active + 1).padStart(2, "0")} <em>/ {String(n).padStart(2, "0")}</em>
          </span>
        </div>

        <div className="slider-stage">
          {slides.map((p, i) => {
            const near = Math.abs(i - active) <= 1;
            return (
              <button
                type="button"
                key={p.id}
                ref={(el) => (cardRefs.current[i] = el)}
                className={`slide${p.vertical ? " is-vertical" : ""}${i === active ? " is-active" : ""}`}
                onClick={() => (i === active ? setOpenIndex(i) : goTo(i))}
                aria-label={i === active ? `Open ${p.title}` : `Show ${p.title}`}
              >
                <video
                  ref={(el) => (videoRefs.current[i] = el)}
                  // only the centre card and its neighbours load video data
                  src={near && armed ? asset(p.videoFile) : undefined}
                  poster={asset(p.thumbnail || posterFor(p.videoFile))}
                  muted
                  loop={!p.previewStart}
                  playsInline
                  preload={i === active ? "auto" : near ? "metadata" : "none"}
                  onLoadedMetadata={(e) => {
                    if (p.previewStart) e.currentTarget.currentTime = p.previewStart;
                  }}
                  onEnded={(e) => {
                    // loop back to the good part, not the opening credits
                    e.currentTarget.currentTime = p.previewStart || 0;
                    e.currentTarget.play().catch(() => {});
                  }}
                />
                <span className="slide-play" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                </span>
              </button>
            );
          })}
        </div>

        <div className="slider-foot container">
          <div className="slider-infos">
          {/* invisible copies of every card's text: they reserve the tallest
              height so the stage never moves when the text changes */}
          {slides.map((p) => (
            <div className="slider-info is-sizer" aria-hidden="true" key={`size-${p.id}`}>
              <p className="slider-meta">
                {companyById[p.company]?.name} · {p.category} · {p.year}
                {isAI(p) && <span className="ai-tag">AI-generated</span>}
              </p>
              <p className="slider-title">
                {p.title.split(" ").map((w, i) => (
                  <span className="word" key={i}>{w}</span>
                ))}
              </p>
              <p className="slider-desc">{p.description}</p>
            </div>
          ))}
          <div className="slider-info" key={cur?.id}>
            <p className="slider-meta">
              {curCompany?.name} · {cur?.category} · {cur?.year}
              {isAI(cur) && <span className="ai-tag">AI-generated</span>}
            </p>
            {/* kinetic title: each word rises in; `key` restarts it per slide */}
            <h3 className="slider-title">
              {cur?.title.split(" ").map((w, i) => (
                <span className="word" style={{ animationDelay: `${i * 70}ms` }} key={i}>
                  {w}
                </span>
              ))}
            </h3>
            <p className="slider-desc">{cur?.description}</p>
          </div>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => setOpenIndex(active)}>
            Watch with sound
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
          </button>
        </div>

      </div>

      {openProject && (
        <VideoModal
          project={openProject}
          companyName={companyById[openProject.company]?.name}
          onClose={() => setOpenIndex(-1)}
          hasPrev={openIndex > 0}
          hasNext={openIndex < n - 1}
          startTime={openProject.previewStart ? 0 : videoRefs.current[openIndex]?.currentTime || 0}
          onPrev={() => setOpenIndex((i) => Math.max(0, i - 1))}
          onNext={() => setOpenIndex((i) => Math.min(n - 1, i + 1))}
        />
      )}
    </section>
  );
}
