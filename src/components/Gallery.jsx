import { useState } from "react";
import { GALLERY } from "../data/gallery";
import { asset } from "../utils/asset";
import Lightbox from "./Lightbox";

// how many tiles to show before the "show more" arrow appears
const INITIAL = 6;

export default function Gallery() {
  const [openIndex, setOpenIndex] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const hasMore = GALLERY.length > INITIAL;
  const shown = expanded ? GALLERY : GALLERY.slice(0, INITIAL);

  return (
    <section id="gallery" className="section gallery">
      <div className="container">
        <div className="plate wide reveal">
          <div className="work-head">
            <div>
              <p className="eyebrow">Shot &amp; Edited · Adora Clinic</p>
              <h2 className="section-title">Photography &amp; Editing</h2>
            </div>
          </div>

          <div className="gallery-grid">
            {shown.map((img, i) => (
              <button
                key={img.id}
                className={`gallery-item${img.span ? " " + img.span : ""}`}
                onClick={() => setOpenIndex(i)}
                aria-label={`View ${img.alt || "image"}`}
              >
                <img
                  src={asset(img.src)}
                  alt={img.alt || ""}
                  loading="lazy"
                  draggable={false}
                  onError={(e) => {
                    // Self-heal a stale cached 404 (e.g. from before the asset
                    // paths were base-prefixed): refetch once, bypassing cache.
                    const el = e.currentTarget;
                    if (el.dataset.retried) return;
                    el.dataset.retried = "1";
                    const u = asset(img.src);
                    el.src = u + (u.includes("?") ? "&" : "?") + "r=1";
                  }}
                  style={img.position ? { objectPosition: img.position } : undefined}
                />
                {img.alt && <span className="gallery-caption">{img.alt}</span>}
              </button>
            ))}
            {GALLERY.length === 0 && (
              <p className="empty">No pictures added yet.</p>
            )}
          </div>

          {hasMore && (
            <button
              className={`gallery-more${expanded ? " open" : ""}`}
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
            >
              <span>{expanded ? "Show less" : `Show all ${GALLERY.length}`}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <Lightbox items={GALLERY} index={openIndex} onIndex={setOpenIndex} onClose={() => setOpenIndex(null)} />
    </section>
  );
}
