/* The BioGlytch-made lesson videos, hosted on this site.
   Each course record in Firestore still holds its old YouTube link in videoID.
   That link is the key here, so the database does not have to change:
   a course whose old link is listed below plays the file hosted on this site instead.
   A course whose videoID is a path to an .mp4 file (for example /assets/videos/x.mp4) also plays here. */

const BASE = "/assets/videos/";

const LIBRARY = [
  { yt: "wa3zaWSpQuE", n: "01", file: "bioglytch-graphenex-01-ai-exploits-deepfake-briefing.mp4", row: "spot", length: "1:28" },
  { yt: "RiwOiPS1fF8", n: "02", file: "bioglytch-graphenex-02-data-privacy-handling-classification.mp4", row: "protect", length: "2:23" },
  { yt: "v9Pcxw7FfRg", n: "03", file: "bioglytch-graphenex-03-device-compliance-security.mp4", row: "protect", length: "1:40" },
  { yt: "jQ9RkBcdXiw", n: "04", file: "bioglytch-graphenex-04-incident-reporting.mp4", row: "respond", length: "1:56" },
  { yt: "GQ6VB6Jt83c", n: "05", file: "bioglytch-graphenex-05-malware-ransomware-awareness.mp4", row: "protect", length: "1:47" },
  { yt: "5VP_ROKuXMA", n: "06", file: "bioglytch-graphenex-06-passwords-authentication.mp4", row: "protect", length: "1:41" },
  { yt: "tUzumixuuww", n: "07", file: "bioglytch-graphenex-07-patching-updates.mp4", row: "protect", length: "2:20" },
  { yt: "Q2jeUaH8TTM", n: "08", file: "bioglytch-graphenex-08-phishing-smishing-essentials.mp4", row: "spot", length: "1:57" },
  { yt: "YimvLAF4GPw", n: "09", file: "bioglytch-graphenex-09-physical-clean-desk-policy.mp4", row: "respond", length: "2:04" },
  { yt: "Hsqt5EQu7CU", n: "10", file: "bioglytch-graphenex-10-qr-code-phishing.mp4", row: "spot", length: "1:41" },
  { yt: "ebYYc2XqXto", n: "11", file: "bioglytch-graphenex-11-safe-web-browsing.mp4", row: "respond", length: "1:56" },
  { yt: "jfj0fCG_C1Y", n: "12", file: "bioglytch-graphenex-12-hybrid-work-security.mp4", row: "respond", length: "2:09" },
  { yt: "FcdNTdYs4mo", n: "13", file: "bioglytch-graphenex-13-social-engineering.mp4", row: "spot", length: "1:48" },
  { yt: "zD7f8FTChp8", n: "14", file: "bioglytch-graphenex-14-social-media-security.mp4", row: "spot", length: "1:23" }
];

export const LIBRARY_ROWS = [
  { id: "spot", title: "Spot the attack" },
  { id: "protect", title: "Protect your data & devices" },
  { id: "respond", title: "Respond & work safely" }
];

const byYouTubeId = new Map(LIBRARY.map((entry) => [entry.yt, entry]));
const byFile = new Map(LIBRARY.map((entry) => [entry.file, entry]));

function youTubeId(raw) {
  const match = raw.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i);
  if (match) return match[1];
  return /^[A-Za-z0-9_-]{11}$/.test(raw) ? raw : "";
}

/** Returns { src, poster, lesson, row, length } for a course whose video is hosted here, or null. */
export function getHostedVideo(course) {
  const raw = String(course?.videoID ?? "").trim();
  if (!raw) return null;

  if (/\.mp4(\?.*)?$/i.test(raw)) {
    const name = raw.split("?")[0].split("/").pop();
    const known = byFile.get(name);
    return {
      src: raw.startsWith("/") || /^https?:/i.test(raw) ? raw : `${BASE}${raw}`,
      poster: known ? `${BASE}posters/${known.n}.jpg` : "",
      lesson: known?.n || "",
      row: known?.row || "",
      length: known?.length || ""
    };
  }

  const entry = byYouTubeId.get(youTubeId(raw));
  if (!entry) return null;
  return {
    src: `${BASE}${entry.file}`,
    poster: `${BASE}posters/${entry.n}.jpg`,
    lesson: entry.n,
    row: entry.row,
    length: entry.length
  };
}
