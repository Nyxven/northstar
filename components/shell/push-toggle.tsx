"use client";

import * as React from "react";
import { BellRing, X } from "lucide-react";
import { removePushSubscription, savePushSubscription, sendTestPush } from "@/lib/actions/push";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";

type PushState = "loading" | "unsupported" | "ios-install" | "denied" | "off" | "on";

function keyBytes(base64: string) {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

/** Push notifications on this device: whether they are on, and turning them on or off. */
export function usePush(publicKey: string | null) {
  const [state, setState] = React.useState<PushState>("loading");

  React.useEffect(() => {
    let cancelled = false;
    void (async () => {
      const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
      if (!supported) {
        /* iPhones and iPads only allow push from an app added to the Home Screen. */
        const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
        if (!cancelled) setState(ios ? "ios-install" : "unsupported");
        return;
      }
      if (Notification.permission === "denied") {
        if (!cancelled) setState("denied");
        return;
      }
      const registration = await navigator.serviceWorker.getRegistration("/");
      const subscription = await registration?.pushManager.getSubscription();
      if (!cancelled) setState(subscription ? "on" : "off");
    })().catch(() => !cancelled && setState("unsupported"));
    return () => {
      cancelled = true;
    };
  }, []);

  const enable = React.useCallback(async (): Promise<string | null> => {
    if (!publicKey) return "Push notifications are not set up on this Northstar yet.";
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      setState(permission === "denied" ? "denied" : "off");
      return permission === "denied" ? "Notifications are blocked for this site. Allow them in your browser's site settings." : "Notifications were not allowed.";
    }
    const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    await navigator.serviceWorker.ready;
    const subscription =
      (await registration.pushManager.getSubscription()) ??
      (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey) }));
    const json = subscription.toJSON() as { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
    if (!json.endpoint || !json.keys?.p256dh || !json.keys.auth) return "This browser did not return a usable subscription.";
    const result = await savePushSubscription({
      endpoint: json.endpoint,
      keys: { p256dh: json.keys.p256dh, auth: json.keys.auth },
      userAgent: navigator.userAgent.slice(0, 300),
    });
    if (!result.ok) {
      await subscription.unsubscribe().catch(() => {});
      return result.error;
    }
    setState("on");
    return null;
  }, [publicKey]);

  const disable = React.useCallback(async () => {
    const registration = await navigator.serviceWorker.getRegistration("/");
    const subscription = await registration?.pushManager.getSubscription();
    if (subscription) {
      await removePushSubscription({ endpoint: subscription.endpoint });
      await subscription.unsubscribe().catch(() => {});
    }
    setState("off");
  }, []);

  return { state, enable, disable };
}

/** The settings row: a switch plus a test button. */
export function PushToggle({ publicKey }: { publicKey: string | null }) {
  const toast = useToast();
  const { state, enable, disable } = usePush(publicKey);
  const [busy, setBusy] = React.useState(false);

  const explain =
    !publicKey
      ? "Not set up on this Northstar yet: the server needs its push keys (VAPID)."
      : state === "unsupported"
        ? "This browser doesn't support push notifications."
        : state === "ios-install"
          ? "On iPhone or iPad, add Northstar to your Home Screen first (Share, then Add to Home Screen), then turn this on from the app."
          : state === "denied"
            ? "Notifications are blocked for this site. Allow them in your browser's site settings, then try again."
            : "Reminders arrive even when Northstar is closed, each morning at about 6 AM.";

  return (
    <div className="space-y-2">
      <label className="flex items-center justify-between gap-4 text-[13.5px]">
        <span>
          Notifications on this device
          <span className="block text-xs text-faint">{explain}</span>
        </span>
        <Switch
          checked={state === "on"}
          disabled={!publicKey || busy || state === "loading" || state === "unsupported" || state === "ios-install"}
          label="Notifications on this device"
          onChange={async (on) => {
            setBusy(true);
            try {
              if (on) {
                const problem = await enable();
                if (problem) toast.error(problem);
                else toast.success("Reminders will come to this device.");
              } else {
                await disable();
                toast.success("This device won't get reminders any more.");
              }
            } catch {
              toast.error("Couldn't change notifications on this device. Please try again.");
            } finally {
              setBusy(false);
            }
          }}
        />
      </label>
      {state === "on" ? (
        <Button
          variant="ghost"
          size="sm"
          loading={busy}
          onClick={async () => {
            setBusy(true);
            const result = await sendTestPush({});
            setBusy(false);
            if (!result.ok) toast.error(result.error);
            else toast.success("Test notification sent.");
          }}
        >
          <BellRing className="size-4" />
          Send a test notification
        </Button>
      ) : null}
    </div>
  );
}

const PROMPT_KEY = "northstar.push.prompt-dismissed";

/** A one-line nudge on the Tasks page to turn reminders on for this device. */
export function PushPrompt({ publicKey }: { publicKey: string | null }) {
  const toast = useToast();
  const { state, enable } = usePush(publicKey);
  const [hidden, setHidden] = React.useState(true);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    try {
      setHidden(window.localStorage.getItem(PROMPT_KEY) === "1");
    } catch {
      setHidden(false);
    }
  }, []);

  if (!publicKey || hidden || state !== "off") return null;
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-accent/25 bg-accent-soft px-4 py-3 text-[13px]">
      <BellRing className="size-4 shrink-0 text-accent-text" />
      <p className="min-w-0 flex-1">
        <span className="font-medium">Get reminded before tasks are due.</span>{" "}
        <span className="text-muted">Reminders come to this device even when Northstar is closed.</span>
      </p>
      <Button
        variant="primary"
        size="sm"
        loading={busy}
        onClick={async () => {
          setBusy(true);
          const problem = await enable().catch(() => "Couldn't turn on notifications. Please try again.");
          setBusy(false);
          if (problem) toast.error(problem);
          else toast.success("Reminders will come to this device.");
        }}
      >
        Turn on
      </Button>
      <button
        type="button"
        className="grid size-7 place-items-center rounded-lg text-muted hover:bg-hover hover:text-fg"
        aria-label="Hide this suggestion"
        onClick={() => {
          setHidden(true);
          try {
            window.localStorage.setItem(PROMPT_KEY, "1");
          } catch {
            /* Hidden for now only. */
          }
        }}
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
