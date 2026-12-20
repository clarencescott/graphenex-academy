/* Live threat map on the learner dashboard. The map is a WebGL page from Kaspersky,
   so it loads a moment after the page, once the lessons have had the first turn. */
const frame = document.getElementById("portalThreatFrame");
const button = document.getElementById("portalThreatLoad");
let loaded = false;

function loadMap() {
  if (!frame || loaded) return;
  loaded = true;
  const iframe = document.createElement("iframe");
  iframe.src = "https://cybermap.kaspersky.com/en/widget/dynamic/light";
  iframe.title = "Live cyberthreat map";
  iframe.loading = "lazy";
  iframe.referrerPolicy = "no-referrer";
  iframe.setAttribute("sandbox", "allow-scripts allow-same-origin allow-popups");
  frame.replaceChildren(iframe);
}

button?.addEventListener("click", loadMap);
if (frame) {
  const start = () => setTimeout(loadMap, 1200);
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}
