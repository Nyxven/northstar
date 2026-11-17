"use client";

import * as React from "react";
import { Share, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StarMark } from "@/components/ui/logo";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

const DISMISS_KEY = "northstar-install-dismissed";

/**
 * Offers to install Northstar as an app. Chrome and Android expose a real
 * install prompt; iOS Safari does not, so there we explain the two taps it
 * takes. Shown once, never while already installed, and stays dismissed.
 */
export function InstallPrompt() {
  const [event, setEvent] = React.useState<InstallEvent | null>(null);
  const [showIos, setShowIos] = React.useState(false);

  React.useEffect(() => {
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      /* ignore */
    }
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (dismissed || standalone) return;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);

    const ua = navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua) || (ua.includes("Mac") && navigator.maxTouchPoints > 1);
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
    if (isIos && isSafari) setShowIos(true);

    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  function dismiss() {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
    setEvent(null);
    setShowIos(false);
  }

  if (!event && !showIos) return null;

  return (
    <div className="fixed inset-x-3 bottom-[4.5rem] z-40 mx-auto max-w-md animate-pop rounded-2xl border border-line bg-raised p-3.5 shadow-pop lg:bottom-5 lg:left-auto lg:right-5 lg:mx-0">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-white">
          <StarMark className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold">Install Northstar</p>
          {event ? (
            <p className="mt-0.5 text-xs text-muted">Add it to your home screen for one-tap access and a full-screen view.</p>
          ) : (
            <p className="mt-0.5 text-xs text-muted">
              Tap <Share className="mx-0.5 inline size-3.5 align-text-bottom" aria-label="Share" /> in Safari, then
              choose <span className="font-medium text-fg">Add to Home Screen</span>.
            </p>
          )}
          {event ? (
            <div className="mt-3 flex gap-2">
              <Button
                variant="primary"
                size="sm"
                onClick={async () => {
                  await event.prompt();
                  await event.userChoice;
                  dismiss();
                }}
              >
                Install
              </Button>
              <Button variant="ghost" size="sm" onClick={dismiss}>
                Not now
              </Button>
            </div>
          ) : null}
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="grid size-7 shrink-0 place-items-center rounded-lg text-faint hover:bg-hover hover:text-fg"
          aria-label="Dismiss"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
