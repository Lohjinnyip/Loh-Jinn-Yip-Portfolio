import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { asset } from "../utils/asset";

const ZOOM = 1.8; // zoom-in scale factor

/**
 * Full-size image viewer shared by the Gallery and the side-project screenshots.
 * items: [{ src, alt, caption? }]  (caption falls back to alt)
 * index: the open item, or null when closed. onIndex(i) moves; onClose() closes.
 * panX: also allow dragging sideways when zoomed (for wide screenshots).
 */
export default function Lightbox({ items, index, onIndex, onClose, panX = false }) {
  const [zoomed, setZoomed] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 }); // drag offset (screen px) when zoomed
  const [dragging, setDragging] = useState(false);
  const imgRef = useRef(null);
  const drag = useRef({ active: false, startX: 0, startY: 0, start: { x: 0, y: 0 }, moved: false });

  const isOpen = index !== null && index !== undefined;
  const item = isOpen ? items[index] : null;
  const count = items.length;
  // the latest index, so several quick key presses each step on from the last
  // one instead of all starting from the index of the current render
  const at = useRef(index);
  at.current = index;
  const go = (i) => {
    at.current = i;
    onIndex(i);
  };
  const prev = () => go(at.current > 0 ? at.current - 1 : count - 1);
  const next = () => go(at.current < count - 1 ? at.current + 1 : 0);

  // reset zoom + pan whenever the open image changes (opening, prev, or next) so
  // a zoomed-in / dragged view never carries over to the next image
  useEffect(() => {
    setZoomed(false);
    setPan({ x: 0, y: 0 });
  }, [index]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  });

  // how far the image may be dragged: half of the extra size the zoom adds, so
  // its edges can be brought into view but no further
  const maxPan = (size) => 0.5 * (ZOOM - 1) * size;

  const onPointerDown = (e) => {
    if (!zoomed) return; // un-zoomed: let the click handler toggle zoom in
    e.preventDefault();
    drag.current = { active: true, startX: e.clientX, startY: e.clientY, start: pan, moved: false };
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!drag.current.active) return;
    const dx = e.clientX - drag.current.startX;
    const dy = e.clientY - drag.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) drag.current.moved = true;
    const img = imgRef.current;
    const mx = panX ? maxPan(img?.offsetWidth || 0) : 0;
    const my = maxPan(img?.offsetHeight || 0);
    setPan({
      x: Math.max(-mx, Math.min(mx, drag.current.start.x + dx)),
      y: Math.max(-my, Math.min(my, drag.current.start.y + dy)),
    });
  };
  const onPointerUp = (e) => {
    if (!drag.current.active) return;
    drag.current.active = false;
    setDragging(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };
  const onImgClick = (e) => {
    e.stopPropagation();
    // a drag just happened → swallow the click so it doesn't toggle the zoom
    if (drag.current.moved) {
      drag.current.moved = false;
      return;
    }
    if (zoomed) setPan({ x: 0, y: 0 });
    setZoomed((z) => !z);
  };

  if (!item) return null;
  const caption = item.caption ?? item.alt;

  return createPortal(
    <div className="lightbox-backdrop" onClick={onClose}>
      <button className="modal-close" onClick={onClose} aria-label="Close">
        ✕
      </button>
      {count > 1 && (
        <button
          className="lightbox-nav prev"
          onClick={(e) => {
            e.stopPropagation();
            prev();
          }}
          aria-label="Previous image"
        >
          ‹
        </button>
      )}
      <figure className="lightbox" onClick={(e) => e.stopPropagation()}>
        {/* click to zoom in / out; when zoomed, click-hold-drag to pan */}
        <img
          ref={imgRef}
          src={asset(item.src)}
          alt={item.alt || ""}
          draggable={false}
          className={`lightbox-img${zoomed ? " zoomed" : ""}${dragging ? " dragging" : ""}`}
          style={
            zoomed
              ? {
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${ZOOM})`,
                  transition: dragging ? "none" : undefined,
                }
              : undefined
          }
          onClick={onImgClick}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
      {count > 1 && (
        <button
          className="lightbox-nav next"
          onClick={(e) => {
            e.stopPropagation();
            next();
          }}
          aria-label="Next image"
        >
          ›
        </button>
      )}
    </div>,
    document.body
  );
}
