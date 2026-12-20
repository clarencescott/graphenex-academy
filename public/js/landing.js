/* Landing page: featured-lesson hero, lesson grid, free lesson player, live threat map and plan prices. */

const LESSONS = [
  { n: "01", title: "AI Exploits & Deepfakes", length: "1 min 28 s", copy: "Your boss calls. Same voice, same laugh. Learn how to spot a deepfake and verify out-of-band." },
  { n: "02", title: "Data Privacy & Classification", length: "2 min 23 s", copy: "Public, internal, confidential. Learn which data goes where, and who gets to see it." },
  { n: "03", title: "Device Compliance & Security", length: "1 min 40 s", copy: "Locks, updates, encryption. A quick check that keeps a lost laptop from becoming a breach." },
  { n: "04", title: "Incident Reporting", length: "1 min 56 s", copy: "Clicked something you shouldn't have? Fast, honest reporting is what stops the damage." },
  { n: "05", title: "Malware & Ransomware", length: "1 min 47 s", copy: "Every file on the shared drive is locking. Learn how ransomware gets in and how to stop it." },
  { n: "06", title: "Passwords & Authentication", length: "1 min 41 s", copy: "Inside the password lab: passphrases, password managers and why MFA beats guessing." },
  { n: "07", title: "Patching & Updates", length: "2 min 20 s", copy: "Updates are pit stops. Skip them and attackers drive right through known holes." },
  { n: "08", title: "Phishing & Smishing", length: "1 min 57 s", copy: "Real or phish? Call each email, text and attachment before you click." },
  { n: "09", title: "Physical & Clean Desk", length: "2 min 04 s", copy: "A friendly stranger, a sticky note, an unlocked screen. Security starts at your desk." },
  { n: "10", title: "QR Code Phishing", length: "1 min 41 s", copy: "QR plus phishing equals quishing. Check where a code goes before you scan it." },
  { n: "11", title: "Safe Web Browsing", length: "1 min 56 s", copy: "Fake login pages, scareware pop-ups and look-alike links. Browse like a pro." },
  { n: "12", title: "Hybrid Work Security", length: "2 min 09 s", copy: "Home, café or airport: keep your work safe wherever you work." },
  { n: "13", title: "Social Engineering", length: "1 min 48 s", copy: "Case file: BEC. How attackers talk their way past good technology." },
  { n: "14", title: "Social Media Security", length: "1 min 23 s", copy: "That gym selfie says more than you think. Share without oversharing." }
];
const FEATURED = ["01", "08", "05", "10", "12"];
const FREE_LESSON_SRC = "/assets/videos/bioglytch-graphenex-01-ai-exploits-deepfake-briefing.mp4";

const poster = (n) => `/assets/videos/posters/${n}.jpg`;
const byNumber = new Map(LESSONS.map((lesson) => [lesson.n, lesson]));
const company = window.companyPortal;

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([key, value]) => {
    if (key === "text") node.textContent = value;
    else node.setAttribute(key, value);
  });
  node.append(...children);
  return node;
}

/* ---------- Hero ---------- */
const heroPoster = document.getElementById("heroPoster");
const heroTitle = document.getElementById("hero-title");
const heroCopy = document.getElementById("heroCopy");
const heroEyebrow = document.getElementById("heroEyebrow");
const heroLength = document.getElementById("heroLength");
const heroWatch = document.getElementById("heroWatch");
const rail = document.getElementById("heroRail");

function showFeatured(n) {
  const lesson = byNumber.get(n);
  if (!lesson) return;
  heroPoster.src = poster(n);
  if (!company) {
    heroTitle.textContent = lesson.title;
    heroCopy.textContent = lesson.copy;
    heroEyebrow.textContent = `Featured lesson · ${n}`;
  }
  heroLength.textContent = lesson.length;
  heroWatch.textContent = n === "01" ? "Watch the free lesson" : "Sign in to watch";
  heroWatch.dataset.lesson = n;
  rail.querySelectorAll("button").forEach((button) => {
    const active = button.dataset.lesson === n;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });
}

FEATURED.forEach((n) => {
  const lesson = byNumber.get(n);
  const button = el("button", { type: "button", role: "tab", "data-lesson": n, "aria-label": `Lesson ${n}: ${lesson.title}` }, [
    el("img", { src: poster(n), alt: "", loading: "lazy", width: "320", height: "180" })
  ]);
  button.addEventListener("click", () => showFeatured(n));
  rail.append(button);
});
showFeatured("01");

/* ---------- Lesson grid ---------- */
const grid = document.getElementById("lessonGrid");
LESSONS.forEach((lesson) => {
  const card = el("button", {
    type: "button",
    class: "lp-lesson",
    "aria-label": lesson.n === "01" ? `Watch free lesson: ${lesson.title}` : `Sign in to watch ${lesson.title}`
  }, [
    el("span", { class: "lp-lesson-thumb" }, [
      el("img", { src: poster(lesson.n), alt: "", loading: "lazy", width: "320", height: "180" }),
      el("span", { class: "lp-lesson-len", text: lesson.length.replace(" min ", ":").replace(" s", "").replace(/^(\d):(\d)$/, "$1:0$2") })
    ]),
    el("span", { class: "lp-lesson-num", text: `Lesson ${lesson.n}` }),
    el("span", { class: "lp-lesson-title", text: lesson.title })
  ]);
  // auth.js has already run by now, so these cards open sign-in through the header button.
  card.addEventListener("click", lesson.n === "01" ? openFreeLesson : () => document.getElementById("openAuthBtn")?.click());
  grid.append(card);
});

/* ---------- Free lesson ---------- */
const freeDialog = document.getElementById("freeLessonDialog");
const freeVideo = document.getElementById("freeLessonVideo");

function openFreeLesson() {
  if (!freeVideo.getAttribute("src")) freeVideo.src = FREE_LESSON_SRC;
  freeDialog.showModal();
  freeVideo.play().catch(() => {});
}
heroWatch.addEventListener("click", () => {
  if (heroWatch.dataset.lesson === "01") {
    openFreeLesson();
  } else {
    document.getElementById("openAuthBtn")?.click();
  }
});
freeDialog.querySelectorAll("[data-close-free]").forEach((button) => button.addEventListener("click", () => freeDialog.close()));
freeDialog.addEventListener("click", (event) => { if (event.target === freeDialog) freeDialog.close(); });
freeDialog.addEventListener("close", () => freeVideo.pause());

/* ---------- Live threat map ----------
   The map is a WebGL page from Kaspersky, so it only loads when it scrolls into view
   (or the visitor presses the button), to keep the first page load fast. */
const threatFrame = document.getElementById("threatFrame");
const threatLoad = document.getElementById("threatLoad");
let threatLoaded = false;

function loadThreatMap() {
  if (threatLoaded) return;
  threatLoaded = true;
  const iframe = el("iframe", {
    src: "https://cybermap.kaspersky.com/en/widget/dynamic/light",
    title: "Live cyberthreat map",
    loading: "lazy",
    referrerpolicy: "no-referrer",
    sandbox: "allow-scripts allow-same-origin allow-popups"
  });
  threatFrame.replaceChildren(iframe);
}
threatLoad.addEventListener("click", loadThreatMap);
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      loadThreatMap();
      observer.disconnect();
    }
  }, { rootMargin: "200px" });
  observer.observe(threatFrame);
}

/* ---------- Plan prices ----------
   Prices live in Stripe. The page shows the current list, and falls back to the printed prices. */
fetch("/api/plans")
  .then((response) => (response.ok ? response.json() : null))
  .then((data) => {
    const plans = Array.isArray(data) ? data : Array.isArray(data?.plans) ? data.plans : [];
    plans.forEach((plan) => {
      const target = document.querySelector(`[data-plan-price="${plan.key}"]`);
      if (!target || typeof plan.amount !== "number") return;
      const amount = plan.amount / 100;
      target.textContent = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: (plan.currency || "usd").toUpperCase(),
        minimumFractionDigits: Number.isInteger(amount) ? 0 : 2
      }).format(amount);
    });
  })
  .catch(() => {});

/* ---------- Footer year ---------- */
const footerYear = document.getElementById("footerYear");
if (footerYear) footerYear.textContent = String(new Date().getFullYear());
