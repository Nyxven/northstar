"use client";

import { useEffect } from "react";

/** Registers the offline shell in production builds only, so it never caches dev assets. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      /* Offline support is a progressive enhancement. */
    });
  }, []);
  return null;
}
