// Ferreluxade Ad Blocker - aggressive page-side protections
(() => {
  // --- 1) Hard block popups ---
  const originalOpen = window.open;
  window.open = function () {
    // Block common popup patterns (ad tabs)
    return null;
  };

  // --- 2) Block click-redirect hijacks (common on sketchy video sites) ---
  // If a click tries to navigate to suspicious ad-ish URLs, stop it.
  const SUSPICIOUS = [
    "doubleclick", "googlesyndication", "adservice", "adnxs", "taboola", "outbrain",
    "promo", "promoted", "sponsor", "tracking", "track", "pixel", "clickid", "redirect"
  ];

  function looksSuspicious(url) {
    try {
      const u = new URL(url, location.href);
      const s = u.href.toLowerCase();
      return SUSPICIOUS.some(k => s.includes(k));
    } catch {
      return false;
    }
  }

  document.addEventListener("click", (e) => {
    // Find nearest link
    let el = e.target;
    while (el && el !== document.documentElement && el.tagName !== "A") el = el.parentElement;

    if (el && el.tagName === "A" && el.href) {
      if (looksSuspicious(el.href)) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  }, true);

  // --- 3) Kill common tracking APIs (this helps on those “adblock test” sites) ---
  // Block navigator.sendBeacon (used by analytics).
  if (navigator.sendBeacon) {
    const origBeacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = function (url, data) {
      if (looksSuspicious(url)) return true; // pretend success
      return origBeacon(url, data);
    };
  }

  // Block fetch/XHR to suspicious endpoints (aggressive).
  const origFetch = window.fetch;
  window.fetch = function (input, init) {
    const url = (typeof input === "string") ? input : (input && input.url);
    if (url && looksSuspicious(url)) {
      return Promise.resolve(new Response("", { status: 204 }));
    }
    return origFetch(input, init);
  };

  const origXHROpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url) {
    this.__ferreluxade_block = url && looksSuspicious(url);
    return origXHROpen.apply(this, arguments);
  };

  const origXHRSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function () {
    if (this.__ferreluxade_block) {
      try { this.abort(); } catch {}
      return;
    }
    return origXHRSend.apply(this, arguments);
  };

  // --- 4) Cosmetic filtering (hide the boxes even when first-party ads slip through) ---
  const style = document.createElement("style");
  style.textContent = `
    /* Common ad containers */
    iframe[src*="ads"],
    iframe[src*="doubleclick"],
    iframe[src*="googlesyndication"],
    iframe[id*="ad"],
    iframe[class*="ad"],

    img[src*="ads"],
    img[src*="banner"],
    img[src*="promo"],
    img[src*="sponsor"],

    div[id*="ad"],
    div[class*="ad"],
    div[class*="ads"],
    div[id*="ads"],
    div[class*="banner"],
    div[id*="banner"],
    div[class*="promo"],
    div[class*="promoted"],
    div[class*="sponsor"],
    div[id*="sponsor"],
    section[class*="sponsor"],
    aside[class*="ad"],
    [aria-label*="advert"],
    [aria-label*="sponsor"],
    [data-ad],
    [data-ads],
    [data-testid*="ad"],
    [id^="ad-"],
    [class^="ad-"] {
      display: none !important;
      visibility: hidden !important;
      height: 0 !important;
      width: 0 !important;
      overflow: hidden !important;
    }
  `;
  document.documentElement.appendChild(style);
})();