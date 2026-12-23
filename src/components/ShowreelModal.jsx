import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { asset } from "../utils/asset";
import { trackEvent } from "../utils/track";

// Self-hosted showreel: public/videos/Showreel-2026.mp4 (draft 6). Compressed
// from the raw export with the audio lowered 6.8 dB to about -20 LUFS, so it
// plays at a comfortable level. Use a new filename when replacing it, so
// returning visitors don't get the old one from cache.
const SHOWREEL_SRC = "/videos/Showreel-2026.mp4";

// ---- shared opener so the Hero button AND the Work card open the same modal --
const ShowreelContext = createContext(() => {});
export const useShowreel = () => useContext(ShowreelContext);

export function ShowreelProvider({ children }) {
  const [open, setOpen] = useState(false);
  const openShowreel = useCallback(() => setOpen(true), []);
  return (
    <ShowreelContext.Provider value={openShowreel}>
      {children}
      {open && <ShowreelModal onClose={() => setOpen(false)} />}
    </ShowreelContext.Provider>
  );
}

// Centered, responsive video modal. ESC / close button / click-outside close it.
// Autoplays WITH sound — the modal opens from a user click (a valid autoplay
// gesture), so browsers allow unmuted playback.
function ShowreelModal({ onClose }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    trackEvent("showreel", "Showreel 2026"); // stats
  }, []);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    document.body.classList.add("modal-open"); // hides the top bar while open
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.body.classList.remove("modal-open");
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-stage">
        <div className="modal" onClick={(e) => e.stopPropagation()}>
          <button className="modal-close" onClick={onClose} aria-label="Close showreel">
            ✕
          </button>

          <div className="modal-video">
            {failed ? (
              <div className="modal-novideo">
                Showreel coming soon — add your file at
                <br />
                <code>public/videos/Showreel-2026.mp4</code>
              </div>
            ) : (
              <video
                src={asset(SHOWREEL_SRC)}
                controls
                autoPlay
                playsInline
                controlsList="nodownload noremoteplayback"
                onContextMenu={(e) => e.preventDefault()}
                onError={() => setFailed(true)}
              />
            )}
          </div>

          <div className="modal-body">
            <h3>2026 Creative Showreel</h3>
            <div className="meta">Video Editing · Content Creation · Motion</div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
