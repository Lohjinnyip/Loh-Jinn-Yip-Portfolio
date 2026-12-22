import { COMPANIES } from "../data/projects";

// Proof band: one line of intro, quick numbers, core skills and who I've
// worked with. The full bio, experience and education live in the resume
// (public/resume/Resume_LohJinnYip.pdf).
const STATS = [
  { num: "3", lbl: "Companies" },
  { num: "100+", lbl: "Videos delivered" },
  { num: "1+", lbl: "Years editing" },
  { num: "EN · BM · 中文", lbl: "Languages", small: true },
];

// Core skills, as listed on the resume.
const SKILLS = [
  "Video Editing",
  "Motion Graphics",
  "Storyboarding",
  "Color Grading",
  "Sound Editing",
  "AI Video Generation",
  "Product Videos",
  "Social Media Content",
  "Photography",
  "3D Generalist",
  "Basic UI Design",
  "AI-Assisted Web Dev",
];

export default function About() {
  return (
    <section id="about" className="section about">
      <div className="container">
        <div className="proof reveal">
          <p className="proof-line">
            Kuala Lumpur-based editor turning briefs into scroll-stopping video.
          </p>
          <p className="proof-sub">
            3D Animation Design graduate (UCSI University). I also build and
            prototype websites with AI tools like Claude, including this one
            and Malaysia Social Pulse, a live dashboard that tracks trending
            videos, sounds and news in Malaysia.
          </p>

          <dl className="proof-stats">
            {STATS.map((s) => (
              <div key={s.lbl} className="proof-stat">
                <dd className={`proof-num${s.small ? " is-small" : ""}`}>{s.num}</dd>
                <dt className="proof-lbl">{s.lbl}</dt>
              </div>
            ))}
          </dl>

          <ul className="proof-skills" aria-label="Core skills">
            {SKILLS.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>

          <p className="proof-clients">
            <span className="proof-clients-lbl">Worked with</span>
            {COMPANIES.map((c) => (
              <span key={c.id} className="proof-client" style={{ "--c": c.accent }}>
                {c.name}
                {c.period && <span className="proof-period">{c.period}</span>}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
