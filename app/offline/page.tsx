import type { Metadata } from "next";
import { WifiOff } from "lucide-react";
import { Logo } from "@/components/ui/logo";

export const metadata: Metadata = { title: "Offline" };
export const dynamic = "force-static";

/** Served by the service worker when a page is requested without a connection. */
export default function OfflinePage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center" style={{ backgroundImage: "var(--glow)" }}>
      <Logo />
      <div className="mt-10 grid size-12 place-items-center rounded-xl bg-accent-soft text-accent-text">
        <WifiOff className="size-5" />
      </div>
      <h1 className="mt-4 text-xl font-semibold tracking-tight">You are offline</h1>
      <p className="mt-2 max-w-sm text-sm text-muted">
        Northstar needs a connection to load your tracker. Your data is safe. Reconnect and this page will reload.
      </p>
      <script dangerouslySetInnerHTML={{ __html: "addEventListener('online',function(){location.reload()})" }} />
    </div>
  );
}
