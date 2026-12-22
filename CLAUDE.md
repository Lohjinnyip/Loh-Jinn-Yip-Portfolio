# Notes for Claude

Portfolio site for Loh Jinn Yip (video editor, Kuala Lumpur). React + Vite,
deployed to GitHub Pages at https://lohjinnyip.github.io/Loh-Jinn-Yip-Portfolio/.
The resume is `public/resume/Resume_LohJinnYip.pdf`. Keep the site in line
with it, but the facts below take priority where the two differ.

## Career facts (confirmed by Jinn Yip)

| When | What |
| --- | --- |
| Jan 2021 – May 2022 | Foundation in Arts, UCSI University |
| Sept 2022 – 2025 | Bachelor of Creative Art (Hons) in 3D Animation Design, UCSI University. Graduated Nov 2025 (the resume says Sept 2025). |
| Sept 2024 – Dec 2024 | Content Creator & Multimedia Intern, Adora Clinic (during the degree) |
| Dec 2025 – Jan 2026 | Video Editor, Shipped Beyond (US-market social content) |
| Mar 2026 – present | Content Creator / Video Editor, Crave Asia |

- **Experience is not continuous.** After Adora he went back to full-time study
  until graduating, so do not count from Sept 2024 to today. Add up the paid
  editing time only: about 4 + 2 + 10 months = 16 months (as of Dec 2026).
  The "Years editing" stat in `src/components/About.jsx` is therefore **1+**.
  Recalculate before changing it: it becomes "2+" only once the summed months
  reach 24.
- Crave Asia work is dated 2026 or later. He joined in March 2026, so a Crave
  project dated 2025 is a mistake.

## Crave Asia work is AI-generated

- **Every** Crave Asia video is AI-generated, made with **Google Flow** and
  **Higgsfield**, using **Claude** and **Codex**, then edited in Premiere Pro
  and After Effects.
- In `src/data/projects.js` every Crave Asia project (`company: "company-a"`)
  lists those four tools first in `tools`. Give new Crave projects the same.
- `isAI(project)` in `projects.js` returns true when a project's `tools`
  include anything in `AI_TOOLS`. It controls the "AI" badge on cards, the
  "AI-generated" tag in the popup and the slider, and the note under the Crave
  Asia tab (`note` on the company in `COMPANIES`).
- Shipped Beyond and Adora Clinic work is not AI-generated unless he says so.

## Working on the site

- `npm run build` then `npm run deploy` (gh-pages) publishes. Building alone
  does not change the live site.
- `vite.config.js` only sets base `/Loh-Jinn-Yip-Portfolio/` for builds. To
  preview a build locally, pass the base explicitly. In Git Bash also stop it
  from rewriting the path:
  `MSYS_NO_PATHCONV=1 npx vite preview --base /Loh-Jinn-Yip-Portfolio/`
- Sections use `.reveal` (fade in on scroll). A headless screenshot shows a
  blank page unless the page is scrolled or `.visible` is added to them.
