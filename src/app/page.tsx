"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Calculator,
  CheckCircle2,
  FileText,
  Languages,
  Lock,
  Sparkles,
  Zap,
} from "lucide-react";
import { useProtection } from "@/context/ProtectionContext";
import { formatMoney } from "@/lib/insuranceData";

const QUICK_CARDS = [
  {
    href: "/simulator",
    title: "1. Do I Even Need It?",
    description:
      "Answer 4 simple questions about your income, loans, and family. We tell you honestly if you should wait.",
    cta: "Run 2-min check",
    icon: Calculator,
  },
  {
    href: "/benefits",
    title: "2. Benefits While Alive",
    description:
      "Turn protection into living utility—backup your freelance/salary paycheck, parents' care, and student loans.",
    cta: "Customize benefits",
    icon: Zap,
  },
  {
    href: "/translator",
    title: "3. Plain-English Rules",
    description:
      "Decode confusing insurance clauses side-by-side and see upfront why claims ever get denied.",
    cta: "Open translator",
    icon: FileText,
  },
  {
    href: "/coach",
    title: "4. Ask the AI Coach",
    description:
      "Skeptical? Ask tough questions like 'Isn't term insurance wasted money?' with zero sales pressure.",
    cta: "Chat with Kora",
    icon: Bot,
  },
];

export default function HomePage() {
  const { currency, calculation, enabledRiders } = useProtection();

  return (
    <div className="space-y-8">
      {/* Clean Minimal Hero */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
          <Sparkles className="h-3.5 w-3.5 text-teal-600" />
          Made for Gen Z & Young Professionals
        </div>

        <h1 className="mt-4 max-w-2xl text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
          Life protection that finally feels simple, honest, and useful today.
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
          Most young people ignore life insurance because it feels distant,
          confusing, and only pays after death. KoraLife flips that—giving you
          living paycheck backup, zero-jargon rules, and a rate locked in your
          20s.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/simulator"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            Start 2-Minute Check <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href="/vault"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            <Lock className="h-4 w-4 text-teal-600" /> Open Google Vault
          </Link>
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
          <Image
            src="/assets/banner.png"
            alt="KoraLife — Life protection built for your 20s and 30s"
            width={1600}
            height={900}
            priority
            className="h-auto w-full object-cover"
          />
        </div>

        {/* Live Snapshot Strip */}
        <div className="mt-8 grid gap-3 border-t border-zinc-100 pt-6 sm:grid-cols-3">
          <div className="rounded-xl bg-zinc-50 p-4">
            <p className="text-xs font-medium text-zinc-500">
              Your Current Estimate
            </p>
            <p className="mt-1 text-xl font-bold text-zinc-900">
              {formatMoney(calculation.finalMonthlyTotal, currency)}/mo
            </p>
            <p className="text-xs text-teal-700">
              {calculation.coffeeEquivalent} • {enabledRiders.length} living
              benefits
            </p>
          </div>

          <div className="rounded-xl bg-zinc-50 p-4">
            <p className="text-xs font-medium text-zinc-500">
              Youth Rate-Lock Advantage
            </p>
            <p className="mt-1 text-xl font-bold text-zinc-900">
              Save {calculation.lifetimeSavingsPercent}%
            </p>
            <p className="text-xs text-zinc-600">
              By locking your health rate before age 30
            </p>
          </div>

          <div className="rounded-xl bg-zinc-50 p-4">
            <p className="text-xs font-medium text-zinc-500">
              Claim Transparency
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xl font-bold text-zinc-900">
              48-hr Track <CheckCircle2 className="h-5 w-5 text-teal-600" />
            </p>
            <p className="text-xs text-zinc-600">
              Plain-English terms with 0 hidden fine print
            </p>
          </div>
        </div>
      </section>

      {/* Featured Voice Guide Banner */}
      <Link
        href="/guide"
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-teal-200 bg-teal-50/70 p-5 transition-colors hover:border-teal-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
            <Languages className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold text-zinc-900">
              Hear &amp; Read Everything in Your Own Language
            </p>
            <p className="mt-0.5 text-sm text-zinc-600">
              English, हिन्दी, Hinglish, मराठी, தமிழ், বাংলা, Español, or
              Français—explaining insurance vs. investing clearly with voice
              narration.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-teal-800 shadow-sm">
          Open Voice Guide <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </Link>

      {/* Simple Page Navigation Grid */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-zinc-500">
          Explore Step by Step
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {QUICK_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition-colors hover:border-teal-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-zinc-900">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                    {card.description}
                  </p>
                </div>

                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 group-hover:text-teal-800">
                  {card.cta} <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
