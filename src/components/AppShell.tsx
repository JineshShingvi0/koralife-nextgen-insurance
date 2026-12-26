"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Bot,
  Calculator,
  FileText,
  Home,
  Languages,
  Lock,
  Zap,
} from "lucide-react";
import { useProtection } from "@/context/ProtectionContext";
import { formatMoney } from "@/lib/insuranceData";
import { GoogleSignInModal } from "./GoogleSignInModal";
import { InstallAppButton } from "./InstallAppButton";

const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: Home, subtitle: "Start here" },
  {
    href: "/guide",
    label: "Voice Guide",
    icon: Languages,
    subtitle: "Your language",
  },
  {
    href: "/simulator",
    label: "Do I Need It?",
    icon: Calculator,
    subtitle: "2-min check",
  },
  {
    href: "/benefits",
    label: "Living Benefits",
    icon: Zap,
    subtitle: "Use while alive",
  },
  {
    href: "/translator",
    label: "Plain English",
    icon: FileText,
    subtitle: "Zero jargon",
  },
  {
    href: "/coach",
    label: "AI Coach",
    icon: Bot,
    subtitle: "Ask anything",
  },
  {
    href: "/vault",
    label: "Google Vault",
    icon: Lock,
    subtitle: "Saved plan",
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const {
    currency,
    setCurrency,
    calculation,
    signInOpen,
    setSignInOpen,
  } = useProtection();

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            <Image
              src="/assets/logokora.png"
              alt="KoraLife logo"
              width={36}
              height={36}
              className="h-9 w-9 rounded-xl border border-zinc-200 bg-white object-contain p-0.5 shadow-sm"
            />
            <div>
              <span className="text-base font-bold tracking-tight text-zinc-900">
                KoraLife
              </span>
              <p className="hidden text-xs text-zinc-500 sm:block">
                Simple protection for your 20s & 30s
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            {/* Simple Currency Toggle */}
            <div
              role="group"
              aria-label="Currency selector"
              className="flex rounded-lg border border-zinc-200 bg-zinc-100 p-0.5 text-xs font-medium"
            >
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`rounded-md px-2.5 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                  currency === "USD"
                    ? "bg-white text-zinc-900 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-900"
                }`}
              >
                USD $
              </button>
              <button
                type="button"
                onClick={() => setCurrency("INR")}
                className={`rounded-md px-2.5 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                  currency === "INR"
                    ? "bg-white text-zinc-900 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-900"
                }`}
              >
                INR ₹
              </button>
            </div>

            {/* Live Monthly Price Pill */}
            <Link
              href="/benefits"
              className="hidden items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 transition-colors hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 sm:inline-flex"
            >
              <span>{formatMoney(calculation.finalMonthlyTotal, currency)}/mo</span>
              <span className="text-teal-600">({calculation.coffeeEquivalent})</span>
            </Link>

            {/* Google Account Button */}
            <InstallAppButton variant="header" />

            {session?.user ? (
              <Link
                href="/vault"
                className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              >
                <span className="h-2 w-2 rounded-full bg-teal-500" />
                <span className="max-w-28 truncate">{session.user.name}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setSignInOpen(true)}
                className="rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              >
                Sign in with Google
              </button>
            )}
          </div>
        </div>

        {/* Mobile Horizontal Page Links */}
        <nav
          aria-label="Mobile page navigation"
          className="flex gap-1.5 overflow-x-auto border-t border-zinc-100 bg-zinc-50/70 px-4 py-2 lg:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                  active
                    ? "bg-teal-600 text-white"
                    : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Main Layout: Clean Sidebar + Spacious Content */}
      <div className="mx-auto flex max-w-6xl gap-8 px-4 py-8 sm:px-6">
        <aside className="hidden w-60 shrink-0 lg:block">
          <nav
            aria-label="Primary page navigation"
            className="sticky top-24 space-y-1 rounded-2xl border border-zinc-200 bg-white p-2.5 shadow-sm"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                    active
                      ? "bg-teal-50 text-teal-900"
                      : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      active
                        ? "bg-teal-600 text-white"
                        : "bg-zinc-100 text-zinc-500"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold leading-tight">
                      {item.label}
                    </p>
                    <p className="text-xs text-zinc-500">{item.subtitle}</p>
                  </div>
                </Link>
              );
            })}
            <div className="pt-2">
              <InstallAppButton variant="sidebar" />
            </div>
          </nav>
        </aside>

        <main className="min-w-0 flex-1 pb-12">{children}</main>
      </div>

      <GoogleSignInModal
        open={signInOpen}
        onClose={() => setSignInOpen(false)}
      />
    </div>
  );
}
