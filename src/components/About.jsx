import { COMPANIES } from "../data/projects";

// Proof band: one line of intro, three quick numbers, languages, and who
// I've worked with. The full bio, skills and education live in the resume.
const STATS = [
  { num: "3", lbl: "Companies" },
  { num: "100+", lbl: "Videos delivered" },
  { num: "1+", lbl: "Years editing" },
  { num: "EN · BM · 中文", lbl: "Languages", small: true },
];

export default function About() {
  return (
    <section id="about" className="section about">
      <div className="container">
        <div className="proof reveal">
          <p className="proof-line">
            Kuala Lumpur-based editor turning briefs into scroll-stopping video.
          </p>

          <dl className="proof-stats">
            {STATS.map((s) => (
              <div key={s.lbl} className="proof-stat">
                <dd className={`proof-num${s.small ? " is-small" : ""}`}>{s.num}</dd>
                <dt className="proof-lbl">{s.lbl}</dt>
              </div>
            ))}
          </dl>

          <p className="proof-clients">
            <span className="proof-clients-lbl">Worked with</span>
            {COMPANIES.map((c) => (
              <span key={c.id} className="proof-client" style={{ "--c": c.accent }}>
                {c.name}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
