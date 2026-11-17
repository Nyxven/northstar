import Link from "next/link";
import { ThemeToggle } from "@/components/shell/theme";
import { Logo } from "@/components/ui/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col" style={{ backgroundImage: "var(--glow)" }}>
      <header className="flex items-center justify-between px-5 py-4 sm:px-8">
        <Link href="/" aria-label="Northstar home">
          <Logo />
        </Link>
        <ThemeToggle />
      </header>
      <main className="flex flex-1 items-center justify-center px-5 pb-16 pt-6">
        <div className="w-full max-w-[380px] animate-rise">{children}</div>
      </main>
    </div>
  );
}
