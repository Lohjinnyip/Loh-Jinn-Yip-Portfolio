import { COMPANIES, PROJECTS } from "../src/data/projects.js";

// SEO extras written into the page at build time:
//  - JSON-LD, which tells Google who this page is about
//  - a plain-text version of the page inside <noscript>, for search engines and
//    AI tools that don't run JavaScript (normal visitors never see it)
//  - sitemap.xml, to submit in Google Search Console
// The video list comes from src/data/projects.js, so it is always up to date.
const URL = "https://lohjinnyip.github.io/Loh-Jinn-Yip-Portfolio/";

const PERSON = {
  "@type": "Person",
  "@id": `${URL}#person`,
  name: "Loh Jinn Yip",
  alternateName: "Jinn Yip",
  url: URL,
  image: `${URL}og-cover.jpg`,
  jobTitle: ["Video Editor", "Content Creator", "AI Visual Creator"],
  address: { "@type": "PostalAddress", addressLocality: "Kuala Lumpur", addressCountry: "MY" },
  worksFor: { "@type": "Organization", name: "Crave Asia" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "UCSI University" },
  knowsLanguage: ["en", "ms", "zh"],
  knowsAbout: [
    "Video editing", "Motion graphics", "Color grading", "Sound editing",
    "Storyboarding", "AI video generation", "Product videos",
    "Social media content", "Photography",
  ],
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${URL}#website`, url: URL, name: "Loh Jinn Yip Portfolio", inLanguage: "en" },
    {
      "@type": "ProfilePage",
      "@id": `${URL}#page`,
      url: URL,
      name: "Loh Jinn Yip, Video Editor in Kuala Lumpur",
      isPartOf: { "@id": `${URL}#website` },
      mainEntity: { "@id": `${URL}#person` },
    },
    PERSON,
  ],
};

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function plainPage() {
  const work = COMPANIES.map((c) => {
    const items = PROJECTS.filter((p) => p.company === c.id)
      .map((p) => `<li><strong>${esc(p.title)}</strong> (${esc(p.category)}, ${esc(p.year)}): ${esc(p.description || "")}</li>`)
      .join("\n");
    return `<h3>${esc(c.name)}</h3>\n<ul>\n${items}\n</ul>`;
  }).join("\n");
  return `<noscript>
<style>#root{display:none}</style>
<div style="max-width:760px;margin:0 auto;padding:40px 20px;color:#dbe7f3;font-family:sans-serif;line-height:1.6">
<h1>Loh Jinn Yip</h1>
<p>Video Editor, Content Creator and AI Visual Creator in Kuala Lumpur, Malaysia. Available for hire.</p>
<p>Commercial videos, social media ads, product demos and AI-generated visuals, from storyboard to final delivery. Currently editing at Crave Asia.</p>
<p><a style="color:#7dd3fc" href="${URL}resume/Resume_LohJinnYip.pdf">Resume (PDF)</a></p>
<h2>Work</h2>
${work}
</div>
</noscript>`;
}

export default function seo() {
  return {
    name: "portfolio-seo",
    transformIndexHtml: (html) => ({
      html: html.replace("<!-- seo:plain-page -->", () => plainPage()),
      tags: [{
        tag: "script",
        attrs: { type: "application/ld+json" },
        children: JSON.stringify(JSON_LD).replace(/</g, "\\u003c"),
        injectTo: "head",
      }],
    }),
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${URL}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>
</urlset>
`,
      });
    },
  };
}
