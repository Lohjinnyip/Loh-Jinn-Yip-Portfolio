import { useState } from "react";
import { asset } from "../utils/asset";
import Lightbox from "./Lightbox";

// A short mention of a web project built with AI, with screenshots as proof.
// The live dashboard sits behind a sign-in, so its link says so (Jinn Yip's choice).
// Screenshots live in /public/projects/ (taken through the view-only share link,
// 1440x900 at 2x). Each source button shows the dashboard filtered to that source.
const LIVE_URL = "https://social-media-trends.onrender.com/#tab=trends";
const VIEWS = [
  {
    key: "tiktok",
    label: "TikTok",
    src: "/projects/pulse-tiktok.webp",
    alt: "Malaysia Social Pulse: trending TikTok videos in Malaysia's Pets category, ranked by trend score",
    caption: "TikTok: trending videos, here filtered to the Pets category",
  },
  {
    key: "instagram",
    label: "Instagram",
    src: "/projects/pulse-instagram.webp",
    alt: "Malaysia Social Pulse: trending Instagram Reels in Malaysia, newest first",
    caption: "Instagram: trending Reels, newest first",
  },
  {
    key: "facebook",
    label: "Facebook",
    src: "/projects/pulse-facebook.webp",
    alt: "Malaysia Social Pulse: trending Facebook posts in Malaysia from the news page WORLD OF BUZZ",
    caption: "Facebook: trending posts, here from the Malaysian news page WORLD OF BUZZ",
  },
  {
    key: "youtube",
    label: "YouTube",
    src: "/projects/pulse-youtube.webp",
    alt: "Malaysia Social Pulse: YouTube's trending chart for Malaysia",
    caption: "YouTube: Malaysia's official trending chart",
  },
  {
    key: "google",
    label: "Google Trends",
    src: "/projects/pulse-google.webp",
    alt: "Malaysia Social Pulse: trending Google searches in Malaysia beside trending sounds and hashtags",
    caption: "Google Trends: what Malaysia is searching for (right), beside the top sounds and hashtags",
  },
  {
    key: "news",
    label: "News",
    src: "/projects/pulse-news.webp",
    alt: "Malaysia Social Pulse: latest Malaysian news headlines from many outlets, in English and Malay",
    caption: "News: the latest Malaysian headlines from 20+ outlets, in English and Malay",
  },
];

const FEATURES = [
  {
    src: "/projects/pulse-popup.webp",
    alt: "Malaysia Social Pulse: a cat video playing in the dashboard, with each of its hashtags matched to TikTok's Pets trend list",
    caption: "Hashtag breakdown: click a video to see which of its hashtags are trending",
    label: "Hashtag breakdown",
  },
  {
    src: "/projects/pulse-rising.webp",
    alt: "Malaysia Social Pulse: Pets hashtags rising in TikTok's Malaysia trend list since the previous pull",
    caption: "Rising hashtags: what moved up TikTok's Pets list since the previous pull",
    label: "Rising hashtags",
    tall: true,
  },
  {
    src: "/projects/pulse-music.webp",
    alt: "Malaysia Social Pulse: music tracks used in Malaysia's trending videos, with how many videos use each one and a preview button",
    caption: "Trending music: the tracks behind the trending videos, with previews",
    label: "Trending music",
    tall: true,
  },
];

// everything the popup can step through: the sources, then the features
const ALL = [...VIEWS, ...FEATURES];

export default function SideProject() {
  const [active, setActive] = useState(0); // which source is shown
  const [openIndex, setOpenIndex] = useState(null); // popup
  const view = VIEWS[active];

  // stepping through the popup also moves the source buttons along
  const moveTo = (i) => {
    setOpenIndex(i);
    if (i < VIEWS.length) setActive(i);
  };

  return (
    <section id="side-project" className="section side-project">
      <div className="container">
        <div className="plate wide reveal side-card">
          <p className="eyebrow">Personal project</p>
          <h2 className="section-title">Malaysia Social Pulse</h2>
          <p className="side-desc">
            A live dashboard that tracks what's trending in Malaysia: videos,
            sounds and news, ranked by how fast they're gaining views. Click any
            video to see which of its hashtags are trending, and how each one's
            rank has moved this week.
          </p>
          <p className="side-live">
            <a href={LIVE_URL} target="_blank" rel="noopener noreferrer">
              Live dashboard <span aria-hidden="true">↗</span>
            </a>
            <span className="side-live-note">sign-in required</span>
          </p>

          <div className="side-tabs" role="group" aria-label="Show the dashboard for one source">
            {VIEWS.map((v, i) => (
              <button
                key={v.key}
                type="button"
                className={`side-tab${i === active ? " on" : ""}`}
                aria-pressed={i === active}
                onClick={() => setActive(i)}
              >
                {v.label}
              </button>
            ))}
          </div>

          <figure className="side-main">
            <button
              type="button"
              className="side-frame"
              onClick={() => setOpenIndex(active)}
              aria-label={`Open full size: ${view.caption}`}
            >
              {/* key: swap the image (and replay its fade) when the source changes */}
              <img key={view.src} src={asset(view.src)} alt={view.alt} loading="lazy" decoding="async" />
              <span className="side-zoom" aria-hidden="true">⤢</span>
            </button>
            <figcaption>{view.caption}</figcaption>
          </figure>

          <p className="side-how-title">How it works</p>
          <div className="side-how">
            {FEATURES.map((f, i) => (
              <figure key={f.src} className={`side-shot${f.tall ? " is-tall" : ""}`}>
                <button
                  type="button"
                  className="side-frame"
                  onClick={() => setOpenIndex(VIEWS.length + i)}
                  aria-label={`Open full size: ${f.caption}`}
                >
                  <img src={asset(f.src)} alt={f.alt} loading="lazy" decoding="async" />
                </button>
                <figcaption>{f.label}</figcaption>
              </figure>
            ))}
          </div>

          <p className="side-foot">Designed and built with Claude · Updates automatically</p>
        </div>
      </div>

      <Lightbox items={ALL} index={openIndex} onIndex={moveTo} onClose={() => setOpenIndex(null)} panX />
    </section>
  );
}
