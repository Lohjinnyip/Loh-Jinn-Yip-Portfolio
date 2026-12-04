import { useEffect, useRef } from "react";

// ============================================================================
//  EDIT BAY BACKGROUND — a quiet, editing-monitor backdrop.
//
//  • A faint dot grid (like a monitor's safe-area grid) on a dark navy base.
//  • Dots near the cursor light up cyan and lean away a little (a "lens").
//  • Click / tap sends a ripple ring through the grid.
//  • Viewfinder corner marks + a scroll-driven timecode readout.
//
//  Kept deliberately subtle so it never competes with the videos. Plain 2D
//  canvas, no WebGL. The rAF loop only runs while something is moving and
//  parks itself when idle, so a still page costs nothing.
//  Also publishes scroll progress as the CSS var --p (used by a few styles).
// ============================================================================

const FPS = 25; // timecode frame rate
const RUNTIME_S = 180; // whole page scroll = 3 minutes of "timeline"

export default function EditBayBackground() {
  const canvasRef = useRef(null);
  const tcRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let w = 0, h = 0, dpr = 1, gap = 32;
    let raf = 0;
    // pointer: target (tx,ty) and eased (px,py); `glow` fades the light in/out
    const pt = { tx: -9999, ty: -9999, px: -9999, py: -9999, glow: 0, glowT: 0 };
    const ripples = []; // { x, y, t0 }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      gap = w < 760 ? 26 : 32;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    };

    const R = 200; // cursor light radius (px)

    const draw = (now) => {
      ctx.clearRect(0, 0, w, h);
      const live = ripples.filter((r) => now - r.t0 < 1400);
      ripples.length = 0;
      ripples.push(...live);

      const ox = (w % gap) / 2;
      const oy = (h % gap) / 2;
      for (let y = oy; y <= h; y += gap) {
        for (let x = ox; x <= w; x += gap) {
          let a = 0.13; // base dot alpha
          let lit = 0; // 0..1 how cyan
          let dx = 0, dy = 0;

          // cursor light + lens push
          if (pt.glow > 0.01) {
            const vx = x - pt.px, vy = y - pt.py;
            const d = Math.hypot(vx, vy);
            if (d < R) {
              const t = (1 - d / R) ** 2 * pt.glow;
              a += 0.55 * t;
              lit = Math.max(lit, t);
              if (!reduced && d > 0.001) {
                dx += (vx / d) * 7 * t;
                dy += (vy / d) * 7 * t;
              }
            }
          }

          // ripple rings
          for (const r of ripples) {
            const age = (now - r.t0) / 1400; // 0..1
            const ring = age * Math.max(w, h) * 0.55;
            const d = Math.hypot(x - r.x, y - r.y);
            const band = Math.abs(d - ring);
            if (band < 40) {
              const t = (1 - band / 40) * (1 - age);
              a += 0.5 * t;
              lit = Math.max(lit, t);
            }
          }

          // white-blue base → cyan when lit
          const rC = Math.round(148 + (56 - 148) * lit);
          const gC = Math.round(166 + (189 - 166) * lit);
          const bC = Math.round(192 + (248 - 192) * lit);
          ctx.fillStyle = `rgba(${rC},${gC},${bC},${Math.min(a, 0.75)})`;
          const s = 1.4 + lit * 1.2;
          ctx.fillRect(x + dx - s / 2, y + dy - s / 2, s, s);
        }
      }
    };

    const loop = (now) => {
      // ease pointer + glow
      const k = reduced ? 1 : 0.18;
      pt.px += (pt.tx - pt.px) * k;
      pt.py += (pt.ty - pt.py) * k;
      pt.glow += (pt.glowT - pt.glow) * 0.12;
      draw(now);
      const moving =
        Math.abs(pt.tx - pt.px) > 0.3 ||
        Math.abs(pt.ty - pt.py) > 0.3 ||
        Math.abs(pt.glowT - pt.glow) > 0.005 ||
        ripples.length > 0;
      raf = moving ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const onMove = (e) => {
      if (pt.glow < 0.01) {
        // first entry: start the light at the pointer instead of sliding in
        pt.px = e.clientX;
        pt.py = e.clientY;
      }
      pt.tx = e.clientX;
      pt.ty = e.clientY;
      pt.glowT = 1;
      wake();
    };
    const onLeave = () => {
      pt.glowT = 0;
      wake();
    };
    const onDown = (e) => {
      if (reduced) return;
      // ignore clicks on buttons / links / videos — only "empty" space ripples
      if (e.target.closest?.("a, button, video, input, textarea, .modal-backdrop")) return;
      ripples.push({ x: e.clientX, y: e.clientY, t0: performance.now() });
      wake();
    };

    // scroll → --p (0..1) + timecode
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      document.documentElement.style.setProperty("--p", p.toFixed(4));
      if (tcRef.current) {
        const frames = Math.round(p * RUNTIME_S * FPS);
        const ff = frames % FPS;
        const total = Math.floor(frames / FPS);
        const ss = total % 60;
        const mm = Math.floor(total / 60) % 60;
        const pad = (n) => String(n).padStart(2, "0");
        tcRef.current.textContent = `00:${pad(mm)}:${pad(ss)}:${pad(ff)}`;
      }
    };

    resize();
    onScroll();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  return (
    <div className="editbay" aria-hidden="true">
      <canvas ref={canvasRef} className="editbay-canvas" />
      {/* viewfinder corner marks */}
      <span className="vf vf-tl" />
      <span className="vf vf-tr" />
      <span className="vf vf-bl" />
      <span className="vf vf-br" />
      <div className="editbay-tc">
        <span className="editbay-rec" /> TC <span ref={tcRef}>00:00:00:00</span>
      </div>
    </div>
  );
}
