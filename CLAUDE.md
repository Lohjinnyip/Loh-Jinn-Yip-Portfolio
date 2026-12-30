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

- **Experience is not continuous.** After Adora, Jinn Yip went back to full-time study
  until graduating, so do not count from Sept 2024 to today. Add up the paid
  editing time only: about 4 + 2 + 10 months = 16 months (as of Dec 2026).
  The "Years editing" stat in `src/components/About.jsx` is therefore **1+**.
  Recalculate before changing it: it becomes "2+" only once the summed months
  reach 24.
- Crave Asia work is dated 2026 or later. Jinn Yip joined in March 2026, so a Crave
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
- Shipped Beyond and Adora Clinic work is not AI-generated unless Jinn Yip says
  so.

## Shipped Beyond and Adora Clinic were edited in CapCut only

- Every Shipped Beyond (`company-b`) and Adora Clinic (`company-c`) project has
  `tools: ["CapCut"]` and nothing else. Give new ones the same.
- Their `role` is always "Editor" (not 3D Artist or Motion Designer).
- "Portable Blender" in Shipped Beyond's titles is the product (a kitchen
  blender), not the Blender 3D app. Don't add Blender as a tool because of it.

## Intro videos (Hero.jsx)

- `public/videos/hero-sequence.mp4` is the scrubbed timeline: 1280×720, 25 fps,
  six 3 s clips, x264 CRF 27 with a keyframe every 6 frames (`-g 6`) so
  scrubbing stays instant. Cut from: Crave 4D Cinematic @3.5 s, Melaka River of
  Time @38.3 s, QSTUDIO Turnstile @0.833 s, AIG Trailer @14.953 s (slowed to
  70%, 2.1 s of source), QSentry AI Smart @4.0 s, CRAVE ProductViu @4.0 s.
  Its stills are `seq-N-hd.webp` (960×540, monitor) and `seq-N.webp` (small,
  timeline thumbs).
- `hero-loop.mp4` (landscape, 720p) is the final full-screen loop. Tall screens
  (`max-aspect-ratio: 2/3`) get `hero-loop-portrait.mp4` instead: a 608×1080
  centre crop of Showreel-2026.mp4 at 2.634–6.6 s, 9.7–17.6 s and 20.45–24.65 s
  (skips the shots with titles and the kids/family shots). The landscape loop's
  Melaka shots have no higher-resolution source in the repo.
- ffmpeg is installed with winget (Gyan.FFmpeg); `scripts/compress-videos.mjs`
  finds it there.

## Malaysia Social Pulse (SideProject.jsx)

- Labelled "Personal project" (not "Built with AI · Side project").
- The live dashboard (social-media-trends.onrender.com) needs a sign-in.
  Jinn Yip chose to link it anyway, marked "sign-in required".
- Source tabs: TikTok, Instagram, Facebook, YouTube, Google Trends, News.
  Screenshots are 1440x900 at 2x, taken through the view-only share link.
  Keep children, private people's close-ups and inflammatory political
  content out of them (Facebook is filtered to @worldofbuzz for this reason).

## Visitor stats (GoatCounter)

- `src/utils/track.js` loads GoatCounter on the live site only (never on
  localhost). `CODE` there is the site code; empty means stats are off.
- Events: `video-<project id>` (VideoModal, each video shown),
  `showreel`, `resume-download`. Page views are counted automatically.
- Most visitors arrive from the resume PDF (made in Canva). Its site link
  should carry `?ref=resume` (or `?ref=<company>` for a tailored copy), which
  GoatCounter shows as the visit's source.

## Working on the site

- `npm run build` then `npm run deploy` (gh-pages) publishes. Building alone
  does not change the live site.
- `vite.config.js` only sets base `/Loh-Jinn-Yip-Portfolio/` for builds. To
  preview a build locally, pass the base explicitly. In Git Bash also stop it
  from rewriting the path:
  `MSYS_NO_PATHCONV=1 npx vite preview --base /Loh-Jinn-Yip-Portfolio/`
- Sections use `.reveal` (fade in on scroll). A headless screenshot shows a
  blank page unless the page is scrolled or `.visible` is added to them.
