import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useShowreel } from "./ShowreelModal";
import { asset } from "../utils/asset";
import { trackEvent } from "../utils/track";

// ============================================================================
//  HERO with an "editing timeline" intro.
//
//  The section is tall and its stage is pinned (sticky). Scrolling drives one
//  progress value p (0 → 1):
//    0.00–0.60  the playhead sweeps the timeline. The program monitor SCRUBS
//               the real footage under the playhead (one short 16:9 sequence
//               video, /videos/hero-sequence.mp4, cut from six Crave Asia
//               films). Until it has downloaded, each clip shows its still
//               (seq-N-hd.webp; the small seq-N.webp is the timeline thumb).
//               Clips snap onto V1 as the playhead reaches them; title, grade
//               and graphics layers are laid down on V2 behind it and show
//               their effect on the monitor.
//    0.60–0.92  the monitor grows to fill the screen and the timeline drops
//               away; the last clip is the live showreel loop. Tall screens
//               (phones) get hero-loop-portrait.mp4, a 9:16 crop of the 1080p
//               showreel: the landscape loop, cropped to a phone, was blurry.
//    0.86–1.00  the hero text + buttons fade in on top.
//  The timeline can also be dragged — that just scrolls the page.
//  It plays even when the system asks for reduced motion (on purpose: it is
//  the point of the page, and it only moves when the visitor scrolls).
//  Everything per-frame is written straight to the DOM (no React re-render).
// ============================================================================

// V1 clips, left → right. `w` = share of the timeline (sums to 100). `dx` /
// `row` = where the clip starts before the edit snaps it into place (dx in %
// of the timeline; row 0 = lifted onto V2, row 1 = V1). Each non-final clip
// is SEG seconds of hero-sequence.mp4, in this order.
const CLIPS = [
  { label: "Crave 4D", w: 13, dx: 0, row: 1 },
  { label: "Melaka River of Time", w: 12, dx: 5, row: 1 },
  { label: "QStudio Turnstile", w: 11, dx: -7, row: 0 },
  { label: "AI Genius", w: 12, dx: 4, row: 1 }, // AIG Trailer: storefront build
  { label: "QSentry AI", w: 11, dx: -5, row: 0 },
  { label: "ProductViu", w: 13, dx: 4, row: 1 },
  { label: "Showreel 2026", w: 28, dx: -3, row: 0, final: true },
];
const SEG = 3; // seconds per clip inside hero-sequence.mp4

// the full-screen loop: landscape, or a 9:16 cut for tall screens. Chosen once
// on load (turning a phone sideways keeps the version it started with).
const TALL = typeof window !== "undefined" && !!window.matchMedia?.("(max-aspect-ratio: 2/3)").matches;
const LOOP = TALL
  ? { src: "/videos/hero-loop-portrait.mp4", poster: "/thumbnails/hero-loop-portrait.webp" }
  : { src: "/videos/hero-loop.mp4", poster: "/thumbnails/hero-loop.webp" };

// V2 layers: adjustment / title / graphics blocks (left + w in % of the
// timeline). `fx` = what the block does to the monitor while under the
// playhead: "title" → title card, "grade" → colour grade, "lower" → lower third,
// "speed" → time-remap tag (bottom-right; the AIG shot has its own top-left title).
const LAYERS = [
  { left: 0.6, w: 8, kind: "title", label: "Title", fx: "title" },
  { left: 14, w: 21.5, kind: "grade", label: "Lumetri Color", fx: "grade" },
  { left: 37.5, w: 9, kind: "grade", label: "Time Remap", fx: "speed" }, // AIG shot is slowed to 70%
  { left: 49, w: 9.5, kind: "grade", label: "Adjustment", fx: "grade" },
  { left: 60, w: 8, kind: "gfx", label: "Callout", fx: "lower" },
  { left: 73.5, w: 9, kind: "title", label: "Logo sting" },
  { left: 84, w: 12.5, kind: "grade", label: "Film LUT" },
];
const KIND_ICON = { title: "T", grade: "fx", gfx: "◆" };

const SEQ_SECONDS = 72; // length the timecode counts up to
const FPS = 25;
const PH_START = 0.03, PH_LEN = 0.57; // part of p the playhead sweep uses

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t) => 1 - (1 - t) ** 3;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const invEaseInOut = (y) => {
  let lo = 0, hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (easeInOut(mid) < y) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
};
const lerp = (a, b, t) => a + (b - a) * t;
const tc = (sec) => {
  const f = Math.floor(sec * FPS);
  const pad = (n) => String(n).padStart(2, "0");
  return `00:${pad(Math.floor(f / FPS / 60))}:${pad(Math.floor(f / FPS) % 60)}:${pad(f % FPS)}`;
};

// A deterministic audio waveform (mirrored bars) for the A1 track.
function waveformPath() {
  let d = "";
  for (let i = 0; i <= 250; i++) {
    const x = i * 4;
    const a =
      0.25 +
      0.75 *
        Math.abs(Math.sin(i * 0.37) * Math.sin(i * 0.071 + 1.3)) *
        (0.6 + 0.4 * Math.abs(Math.sin(i * 1.7)));
    const h = a * 18;
    d += `M${x} ${(20 - h).toFixed(1)}V${(20 + h).toFixed(1)}`;
  }
  return d;
}

export default function Hero() {
  const openShowreel = useShowreel();

  const clips = useMemo(() => {
    let left = 0, seg = 0;
    return CLIPS.map((c) => {
      const poster = c.final ? "/thumbnails/hero-loop.webp" : `/thumbnails/seq-${seg}.webp`;
      const still = c.final ? LOOP.poster : `/thumbnails/seq-${seg}-hd.webp`;
      const out = { ...c, left, poster, still, seg: c.final ? -1 : seg };
      left += c.w;
      if (!c.final) seg += 1;
      return out;
    });
  }, []);
  const wave = useMemo(waveformPath, []);

  const sectionRef = useRef(null);
  const stageRef = useRef(null); // the pinned full-screen stage
  const screenRef = useRef(null); // the media layer that grows to full screen
  const frameRef = useRef(null); // monitor bezel + labels
  const slotRef = useRef(null); // where the monitor sits before it expands
  const laneRef = useRef(null); // video tracks area (V2 + V1)
  const tracksRef = useRef(null); // draggable timeline area
  const panelRef = useRef(null); // the whole timeline panel
  const playheadRef = useRef(null);
  const shadeRef = useRef(null);
  const copyRef = useRef(null);
  const recRef = useRef(null);
  const hintRef = useRef(null);
  const videoRef = useRef(null); // showreel loop (final clip / hero bg)
  const seqRef = useRef(null); // scrubbed sequence video
  const overlayRef = useRef(null); // title / lower-third / fx tags on the monitor
  const lowerNameRef = useRef(null);
  const clipRefs = useRef([]);
  const layerRefs = useRef([]);
  const tcRefs = useRef([]);
  const ctl = useRef({}); // shared between the scroll effect + drag handlers

  // ---- load the sequence in one go ----
  // Scrubbing a half-downloaded video makes the browser drop the download and
  // start again at every jump, so on a slow connection the picture froze. The
  // whole file is fetched first and then handed to the player.
  useEffect(() => {
    const seq = seqRef.current;
    const file = asset("/videos/hero-sequence.mp4");
    const abort = new AbortController();
    let blobUrl = "";
    const ready = () => {
      ctl.current.seqReady = true;
      ctl.current.refresh?.();
    };
    seq.addEventListener("loadeddata", ready);
    fetch(file, { signal: abort.signal })
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((blob) => {
        if (abort.signal.aborted) return;
        blobUrl = URL.createObjectURL(blob);
        seq.src = blobUrl;
        seq.load();
      })
      .catch(() => {
        if (!abort.signal.aborted) seq.src = file; // plain streaming as a fallback
      });
    return () => {
      abort.abort();
      ctl.current.seqReady = false;
      seq.removeEventListener("loadeddata", ready);
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, []);

  // ---- scroll-driven timeline ----
  // layout effect: position the monitor before the first paint (no flash of
  // the full-screen video)
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const seq = seqRef.current;
    const screen = screenRef.current;
    let target = 0, p = 0, raf = 0;
    let slot = { x: 0, y: 0, w: 0, h: 0 }, lane = { w: 0, h: 0 };
    let lastActive = -1, introOn = null, lastFx = "";

    // ---- scrubbing: never queue seeks — jump to the newest time once the
    //      previous seek has landed ----
    let want = 0;
    const seekTo = (t) => {
      want = t;
      if (!ctl.current.seqReady) return; // the clip's still is showing instead
      if (!seq.seeking && Math.abs(seq.currentTime - t) > 0.03) seq.currentTime = t;
    };
    const onSeeked = () => {
      if (Math.abs(seq.currentTime - want) > 0.03) seq.currentTime = want;
    };
    seq.addEventListener("seeked", onSeeked);

    // slot + lane sizes, in coordinates of the pinned stage
    const measure = () => {
      const st = stageRef.current.getBoundingClientRect();
      const s = slotRef.current.getBoundingClientRect();
      const l = laneRef.current.getBoundingClientRect();
      slot = { x: s.left - st.left, y: s.top - st.top, w: s.width, h: s.height };
      lane = { w: l.width, h: l.height };
    };

    const readTarget = () => {
      const r = section.getBoundingClientRect();
      const range = section.offsetHeight - window.innerHeight;
      target = range > 0 ? clamp(-r.top / range) : 1;
    };

    const render = () => {
      const vw = stageRef.current.clientWidth, vh = stageRef.current.clientHeight;

      // 1. playhead + clips snapping into place
      const ph = easeInOut(clamp((p - PH_START) / PH_LEN));
      playheadRef.current.style.transform = `translateX(${ph * lane.w}px)`;
      let active = clips.length - 1;
      clips.forEach((c, i) => {
        const start = c.left / 100;
        if (ph >= start && ph < start + c.w / 100) active = i;
        const snap = easeOut(clamp((ph - (start - 0.14)) / 0.14));
        const dx = (c.dx / 100) * lane.w * (1 - snap);
        const dy = c.row === 0 ? -(lane.h / 2) * (1 - snap) : 0;
        const el = clipRefs.current[i];
        if (el) {
          el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
          el.classList.toggle("is-snapped", snap > 0.98);
        }
      });
      const cur = clips[active];
      if (active !== lastActive) {
        lastActive = active;
        clipRefs.current.forEach((el, i) => el?.classList.toggle("is-current", i === active));
        screen.classList.toggle("is-final", !!cur.final);
        if (!ctl.current.seqReady && !cur.final) seq.poster = asset(cur.still);
        if (lowerNameRef.current) lowerNameRef.current.textContent = cur.label;
      }
      // the monitor scrubs the footage under the playhead
      if (!cur.final) {
        const local = clamp((ph - cur.left / 100) / (cur.w / 100), 0, 0.985);
        seekTo(cur.seg * SEG + local * SEG);
      }

      // V2 layers are laid down behind the playhead; the one under it shows
      // its effect on the monitor
      let fx = "";
      LAYERS.forEach((l, i) => {
        const el = layerRefs.current[i];
        const shown = clamp((ph - l.left / 100) / (l.w / 100));
        if (el) el.style.clipPath = `inset(0 ${((1 - shown) * 100).toFixed(2)}% 0 0)`;
        if (l.fx && shown > 0 && shown < 1) fx = l.fx;
      });

      const t = tc(ph * SEQ_SECONDS);
      tcRefs.current.forEach((el) => el && (el.textContent = t));

      // 2. monitor → full screen
      const e = easeInOut(clamp((p - 0.6) / 0.32));
      if (e > 0.01) fx = "";
      if (fx !== lastFx) {
        lastFx = fx;
        screen.dataset.fx = fx;
      }
      const s = screen.style;
      s.left = `${lerp(slot.x, 0, e)}px`;
      s.top = `${lerp(slot.y, 0, e)}px`;
      s.width = `${lerp(slot.w, vw, e)}px`;
      s.height = `${lerp(slot.h, vh, e)}px`;
      s.borderRadius = `${lerp(10, 0, e)}px`;
      const f = frameRef.current.style;
      f.left = s.left; f.top = s.top; f.width = s.width; f.height = s.height;
      f.opacity = String(1 - clamp(e * 2.2));
      panelRef.current.style.transform = `translateY(${e * 42}vh)`;
      panelRef.current.style.opacity = String(1 - clamp(e * 1.6));
      panelRef.current.style.pointerEvents = e > 0.2 ? "none" : "";
      shadeRef.current.style.opacity = String(e);
      hintRef.current.style.opacity = String(1 - clamp(p / 0.05));

      // the showreel loop sits unseen behind the sequence at first, so it
      // only starts downloading once the visitor has begun scrolling, and
      // after the sequence so the two don't compete for a slow connection
      const bg = videoRef.current;
      if (!ctl.current.loopOn && bg && ((p > 0.12 && ctl.current.seqReady) || p > 0.55)) {
        ctl.current.loopOn = true;
        bg.preload = "auto";
        bg.play().catch(() => {});
      }

      // 3. hero copy
      const c = clamp((p - 0.86) / 0.12);
      copyRef.current.style.opacity = String(c);
      copyRef.current.style.transform = `translateY(${(1 - easeOut(c)) * 24}px)`;
      copyRef.current.style.pointerEvents = c > 0.5 ? "auto" : "none";
      recRef.current.style.opacity = String(c);

      // the nav stays hidden until the hero has formed
      const on = p < 0.9;
      if (on !== introOn) {
        introOn = on;
        document.body.classList.toggle("intro-active", on);
      }
    };

    const tick = () => {
      const d = target - p;
      p = Math.abs(d) < 0.0005 ? target : p + d * 0.14;
      render();
      raf = Math.abs(target - p) > 0.0005 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      readTarget();
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onResize = () => {
      measure();
      readTarget();
      p = target;
      render();
    };

    // drag the timeline = scroll the page to that playhead position
    ctl.current.scrubTo = (clientX) => {
      const l = laneRef.current.getBoundingClientRect();
      const ph = clamp((clientX - l.left) / l.width);
      const pp = PH_START + PH_LEN * invEaseInOut(ph);
      const range = section.offsetHeight - window.innerHeight;
      const top = section.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + pp * range, behavior: "instant" });
    };

    ctl.current.refresh = render;
    onResize();
    // fonts / images can shift the layout just after mount — re-measure once
    const t = setTimeout(onResize, 400);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(t);
      seq.removeEventListener("seeked", onSeeked);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
      document.body.classList.remove("intro-active");
    };
  }, [clips]);

  // pause the loop once the section is scrolled away (saves battery + CPU)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      const v = videoRef.current;
      if (!v) return;
      if (e.isIntersecting && ctl.current.loopOn) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.01 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // ---- drag / click to scrub ----
  const onTrackDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const el = tracksRef.current;
    el.setPointerCapture?.(e.pointerId);
    el.classList.add("is-scrubbing");
    ctl.current.scrubTo?.(e.clientX);
    const move = (ev) => ctl.current.scrubTo?.(ev.clientX);
    const up = () => {
      el.classList.remove("is-scrubbing");
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };

  return (
    <section id="home" className="intro" ref={sectionRef}>
      <div className="hero" ref={stageRef}>
        {/* ---- media layer: starts as the program monitor, ends full screen ---- */}
        <div className="tl-screen" ref={screenRef}>
          <video
            ref={seqRef}
            className="tl-seq"
            poster={asset("/thumbnails/seq-0-hd.webp")}
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
          />
          <video
            ref={videoRef}
            className="hero-bg"
            src={asset(LOOP.src)}
            poster={asset(LOOP.poster)}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
          />
          {/* what the V2 layer under the playhead "renders" */}
          <div className="tl-overlay" ref={overlayRef} aria-hidden="true">
            <div className="tl-ov-title">
              <span>Crave Asia · Reel 2026</span>
              <strong>Loh Jinn Yip</strong>
            </div>
            <div className="tl-ov-lower">
              <strong ref={lowerNameRef}>Crave 4D</strong>
              <span>Edit · Crave Asia</span>
            </div>
            <span className="tl-ov-tag">
              <i /> Lumetri Color
            </span>
            <span className="tl-ov-tag tl-ov-speed">
              <b>◷</b> Time Remap · 70%
            </span>
          </div>
          <div className="hero-shade" ref={shadeRef} aria-hidden="true" />
        </div>

        {/* monitor bezel + labels; follows the media layer, fades as it grows */}
        <div className="tl-frame" ref={frameRef} aria-hidden="true">
          <span className="tl-frame-label">
            <span className="tl-dot" /> Program · Loh_Jinn_Yip_Reel
          </span>
          <span className="tl-frame-tc" ref={(el) => (tcRefs.current[0] = el)}>00:00:00:00</span>
        </div>

        {/* ---- editing layout: monitor slot + timeline panel ---- */}
        <div className="tl-layout" aria-hidden="true">
          <div className="tl-slot-wrap">
            <div className="tl-slot" ref={slotRef} />
          </div>

          <div className="tl-panel" ref={panelRef}>
            <div className="tl-panel-head">
              <span>Sequence 01 · Crave Asia Reel</span>
              <span className="tl-panel-tc" ref={(el) => (tcRefs.current[1] = el)}>00:00:00:00</span>
            </div>
            <div className="tl-body">
              <div className="tl-heads">
                <span className="tl-ruler-gap" />
                <span>V2</span>
                <span>V1</span>
                <span>A1</span>
              </div>
              <div className="tl-tracks" ref={tracksRef} onPointerDown={onTrackDown}>
                <div className="tl-ruler">
                  {[0, 15, 30, 45, 60].map((sec) => (
                    <span key={sec} style={{ left: `${(sec / SEQ_SECONDS) * 100}%` }}>
                      {tc(sec).slice(3, 8)}
                    </span>
                  ))}
                </div>
                <div className="tl-lane" ref={laneRef}>
                  {LAYERS.map((l, i) => (
                    <div
                      key={l.label + i}
                      ref={(el) => (layerRefs.current[i] = el)}
                      className={`tl-layer is-${l.kind}`}
                      style={{ left: `${l.left}%`, width: `${l.w}%`, clipPath: "inset(0 100% 0 0)" }}
                    >
                      <span className="tl-layer-in">
                        <b>{KIND_ICON[l.kind]}</b>
                        <span>{l.label}</span>
                      </span>
                    </div>
                  ))}
                  {clips.map((c, i) => (
                    <div
                      key={c.label}
                      ref={(el) => (clipRefs.current[i] = el)}
                      className={`tl-clip${c.final ? " is-final" : ""}`}
                      style={{ left: `${c.left}%`, width: `${c.w}%` }}
                    >
                      <div className="tl-clip-in" style={{ animationDelay: `${250 + i * 70}ms` }}>
                        <span className="tl-clip-thumb" style={{ backgroundImage: `url("${asset(c.poster)}")` }} />
                        <span className="tl-clip-label">{c.label}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="tl-audio">
                  <svg viewBox="0 0 1000 40" preserveAspectRatio="none">
                    <path d={wave} />
                  </svg>
                </div>
                <div className="tl-playhead" ref={playheadRef}>
                  <span />
                </div>
              </div>
            </div>
          </div>
        </div>

        <span className="tl-hint" ref={hintRef} aria-hidden="true">
          Scroll down <span className="tl-hint-arrow">↓</span>
        </span>

        {/* ---- hero text (fades in once the monitor fills the screen) ---- */}
        <span className="hero-rec" ref={recRef} aria-hidden="true">
          <span className="hero-rec-dot" /> Showreel 2026
        </span>

        <div className="container hero-inner">
          <div className="hero-copy" ref={copyRef}>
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
              Crave Asia, and building websites like this one with AI.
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
                href={asset("/resume/Resume_LohJinnYip.pdf")}
                className="btn btn-ghost"
                download="Resume_LohJinnYip.pdf"
                onClick={() => trackEvent("resume-download", "Resume downloaded")}
              >
                Download Resume
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16" /></svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
