"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const GA_ID = "G-4QP6J798E8";
const STORAGE_KEY = "pp:analytics-consent";
const OPEN_EVENT = "pp:cookie-settings";

type Choice = "granted" | "denied";
type GtagWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

function readChoice(): Choice | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

function saveChoice(choice: Choice) {
  try {
    localStorage.setItem(STORAGE_KEY, choice);
  } catch {}
}

/** Adds Google Analytics to the page. Only ever called after the visitor has accepted. */
function loadAnalytics() {
  const w = window as GtagWindow;
  if (w.gtag) return;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() {
    // gtag.js expects the arguments object itself, not an array.
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", GA_ID);
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
}

function clearAnalyticsCookies() {
  const parts = location.hostname.split(".");
  const domains = ["", ...parts.map((_, i) => `; domain=.${parts.slice(i).join(".")}`)];
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!name.startsWith("_ga")) continue;
    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
  }
}

function trackContactClick(event: MouseEvent) {
  const gtag = (window as GtagWindow).gtag;
  if (!gtag || location.pathname.startsWith("/admin")) return;
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  const href = (link?.getAttribute("href") ?? "").toLowerCase();
  if (/^https:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//.test(href)) gtag("event", "whatsapp_click");
  else if (href.startsWith("tel:")) gtag("event", "phone_click");
  else if (href.startsWith("mailto:")) gtag("event", "email_click");
}

/** Asks before loading Google Analytics and remembers the answer. */
export function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const choice = readChoice();
    if (choice === "granted") loadAnalytics();
    if (!choice) setShow(true);
    const open = () => setShow(true);
    window.addEventListener(OPEN_EVENT, open);
    document.addEventListener("click", trackContactClick);
    return () => {
      window.removeEventListener(OPEN_EVENT, open);
      document.removeEventListener("click", trackContactClick);
    };
  }, []);

  const accept = () => {
    saveChoice("granted");
    setShow(false);
    loadAnalytics();
  };
  const decline = () => {
    const wasLoaded = Boolean((window as GtagWindow).gtag);
    saveChoice("denied");
    setShow(false);
    if (wasLoaded) {
      // Consent withdrawn: remove the cookies and reload without analytics.
      (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = true;
      clearAnalyticsCookies();
      location.reload();
    }
  };

  if (!show) return null;
  return (
    <div role="region" aria-label="Cookie choices" className="fixed inset-x-4 bottom-4 z-[70] max-w-md border border-line bg-charcoal/95 p-5 text-sm backdrop-blur md:left-6 md:right-auto">
      <p className="text-mist">
        May we use Google Analytics cookies to see how visitors use this site? We don’t use advertising cookies.{" "}
        <Link href="/privacy#cookies" className="text-ivory underline underline-offset-4">Read our cookie policy</Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={accept} className="btn min-h-0 px-5 py-2.5">Accept</button>
        <button type="button" onClick={decline} className="btn min-h-0 px-5 py-2.5">Decline</button>
      </div>
    </div>
  );
}

export function CookieSettingsButton() {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))} className="btn mt-6 min-h-0 px-5 py-2.5">
      Change cookie choice
    </button>
  );
}
