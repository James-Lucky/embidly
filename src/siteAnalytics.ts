import { DOCS_URL, GITHUB_URL, NPM_URL } from "./components/landing/landingData";

type Action = "visit" | "install" | "code" | "npm" | "github" | "docs" | "support" | "faq"
  | "chat" | "message" | "video" | "finished" | "vite" | "next" | "cra"
  | "coffee_header" | "coffee_menu" | "coffee_footer";

function referrerGroup() {
  if (!document.referrer) return "direct";
  const host = new URL(document.referrer).hostname;
  if (host === location.hostname) return "direct";
  if (/(^|\.)github\.com$/.test(host)) return "github";
  if (/(^|\.)npmjs\.com$/.test(host)) return "npm";
  if (/(^|\.)(google|bing|duckduckgo|yahoo|baidu)\./.test(host)) return "search";
  if (/(^|\.)(linkedin|reddit|instagram|facebook|x|twitter|t\.co)\b/.test(host)) return "social";
  return "other";
}

function identifier(storage: Storage, key: string, duration: number, renew = false) {
  const now = Date.now();
  const [id, expiry] = (storage.getItem(key) ?? "").split(":");
  const active = id && Number(expiry) > now;
  const value = active ? id : crypto.randomUUID();
  if (!active || renew) storage.setItem(key, value + ":" + (now + duration));
  return value;
}

// Only the landing page imports this module. Never send URLs, text fields or chat content.
export function track(action: Action) {
  try {
    if (navigator.doNotTrack === "1" || ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)
      || localStorage.getItem("fc.optout") || location.pathname !== "/") return;
    const visitor = identifier(localStorage, "fc.visitor", 90 * 86400000);
    const session = identifier(sessionStorage, "fc.session", 30 * 60000, true);
    const device = innerWidth < 640 ? "mobile" : innerWidth < 1024 ? "tablet" : "desktop";
    void fetch("/api/analytics", {
      method: "POST", keepalive: true, credentials: "omit", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitor, session, device, source: referrerGroup(), action }),
    }).catch(() => {});
  } catch {
    // Browsers may block storage or disable analytics.
  }
}

export function startSiteAnalytics() {
  track("visit");
  document.addEventListener("click", event => {
    const control = event.target instanceof Element ? event.target.closest("button, a") : null;
    if (control instanceof HTMLAnchorElement) {
      if (control.matches(".coffee-link")) {
        track(control.closest("footer") ? "coffee_footer" : control.closest("#site-nav") ? "coffee_menu" : "coffee_header");
      } else if (control.href === NPM_URL) track("npm");
      else if (control.href === DOCS_URL || control.href === GITHUB_URL + "#props") track("docs");
      else if (control.href.startsWith(GITHUB_URL)) track("github");
    } else if (control?.matches(".support-button")) track("support");
    else if (control?.matches(".chatbot-trigger-btn, #playground .solid-button")) track("chat");
  }, true);
  document.addEventListener("toggle", event => {
    if (event.target instanceof HTMLDetailsElement && event.target.open && event.target.closest("#faq")) track("faq");
  }, true);
  for (const event of ["play", "ended"]) {
    document.addEventListener(event, e => {
      if (e.target instanceof HTMLVideoElement) track(event === "play" ? "video" : "finished");
    }, true);
  }
}
