// ============================================================================
//  BRAND LOGO MARQUEE  — infinite horizontal scroll of the tools used
// ============================================================================
//  Matches the TOOLS list on the resume. Logos are self-hosted in
//  /public/logos/ (official SVGs from svgl.app / LobeHub icons; Higgsfield and
//  Google Flow only publish PNG app icons, so those are small .webp files).
//  To add a tool: drop its logo in /public/logos/ and add a line below.
// ============================================================================
import { asset } from "../utils/asset";

const LOGOS = [
  { name: "Premiere Pro", file: "premiere.svg" },
  { name: "After Effects", file: "after-effects.svg" },
  { name: "Photoshop", file: "photoshop.svg" },
  { name: "Media Encoder", file: "media-encoder.svg" },
  { name: "CapCut", file: "capcut.svg" },
  { name: "Canva", file: "canva.svg" },
  { name: "Google Flow", file: "google-flow.webp", tile: true },
  { name: "Gemini", file: "gemini.svg" },
  { name: "Higgsfield", file: "higgsfield.webp", tile: true },
  { name: "ChatGPT", file: "chatgpt.svg" },
  { name: "Claude", file: "claude.svg" },
  { name: "VS Code", file: "vscode.svg" },
];

export default function Marquee() {
  // Render the list twice so the -50% keyframe loops seamlessly.
  const loop = [...LOGOS, ...LOGOS];

  return (
    <section className="section marquee-section" aria-label="Software and tools">
      <div className="container">
        <p className="marquee-eyebrow reveal">Tools of the trade</p>
        <div className="marquee reveal" aria-hidden="true">
          <div className="marquee-track">
            {loop.map((logo, i) => (
              <div className="logo-chip" key={`${logo.name}-${i}`}>
                <span className={`logo-mark${logo.tile ? " is-tile" : ""}`}>
                  <img src={asset(`/logos/${logo.file}`)} alt="" width="46" height="46" decoding="async" />
                </span>
                <span className="logo-name">{logo.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
