// Visitor stats with GoatCounter (no cookies, no personal data).
// The dashboard is at https://<CODE>.goatcounter.com.
//
// CODE is the site code chosen when signing up. While it is empty nothing loads.
// Stats are never sent from the dev server (localhost), only from the live site.
//
// What gets counted:
//   - one page view per visit (count.js does this by itself). A link with
//     ?ref=<tag> shows <tag> as the visit's source, e.g. ?ref=resume in the PDF.
//   - events: "video-<project id>", "showreel", "resume-download".
const CODE = "";

const queue = []; // events fired before count.js has loaded

export function loadAnalytics() {
  if (!CODE || import.meta.env.DEV) return;
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.dataset.goatcounter = `https://${CODE}.goatcounter.com/count`;
  s.onload = () => queue.splice(0).forEach(send);
  document.head.appendChild(s);
}

function send(ev) {
  window.goatcounter?.count?.(ev);
}

// Count a click or an opened video. `name` is the event's id on the dashboard;
// `title` is the readable label shown next to it.
export function trackEvent(name, title = name) {
  if (!CODE || import.meta.env.DEV) return;
  const ev = { path: name, title, event: true };
  if (window.goatcounter?.count) send(ev);
  else queue.push(ev);
}
