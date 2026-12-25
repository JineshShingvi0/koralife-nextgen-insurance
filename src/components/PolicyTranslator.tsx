"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileSearch,
  Scale,
  ShieldAlert,
  Sparkles,
  Timer,
  XCircle,
} from "lucide-react";
import {
  analyzeCustomClause,
  POLICY_CLAUSES,
  type PolicyClause,
} from "@/lib/insuranceData";

const CATEGORIES: Array<"All" | PolicyClause["category"]> = [
  "All",
  "Clarity",
  "Payouts",
  "Exclusions",
  "Myth-Buster",
];

const CLAIM_TIMELINE = [
  {
    step: "Hour 0–2",
    title: "1-Tap Nominee Alert",
    detail:
      "Your Trusted Circle opens your saved Kora link—no hunting through paper drawers.",
  },
  {
    step: "Hour 2–12",
    title: "3-Doc Upload",
    detail:
      "Only standard ID & claim docs uploaded directly in-app with live progress tracking.",
  },
  {
    step: "Hour 12–48",
    title: "Fast Liquidity",
    detail:
      "15% emergency advance released within 48 hours while final settlement completes.",
  },
];

export function PolicyTranslator() {
  const [category, setCategory] = useState<"All" | PolicyClause["category"]>(
    "All"
  );
  const [customClause, setCustomClause] = useState("");

  const filtered =
    category === "All"
      ? POLICY_CLAUSES
      : POLICY_CLAUSES.filter((c) => c.category === category);

  const customResult = customClause.trim()
    ? analyzeCustomClause(customClause)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Plain-English Policy Translator
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Decode confusing fine print and see upfront why claims ever get
            denied.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-xl border border-zinc-200 bg-white p-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                category === cat
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-600 hover:bg-zinc-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Jargon Decoder */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <FileSearch className="h-5 w-5 text-teal-600" />
          <h2 className="text-base font-bold text-zinc-900">
            Paste Any Policy Clause to Translate It
          </h2>
        </div>
        <p className="mt-1 text-xs text-zinc-500">
          Try words like &ldquo;Sum Assured, 90-day waiting period, guaranteed
          maturity benefit, or exclusion.&rdquo;
        </p>

        <textarea
          rows={2}
          value={customClause}
          onChange={(e) => setCustomClause(e.target.value)}
          placeholder="e.g. 'The Sum Assured with Maturity Benefit is subject to a 90-day waiting period and policy exclusions...'"
          className="mt-3 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-sm text-zinc-900 focus-visible:border-teal-500 focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20"
        />

        {customResult && (
          <div className="mt-4 space-y-2 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <div className="flex flex-wrap gap-1.5">
              {customResult.detectedTerms.map((term) => (
                <span
                  key={term}
                  className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-semibold text-teal-800"
                >
                  {term}
                </span>
              ))}
            </div>
            <p className="text-sm font-medium text-zinc-800">
              {customResult.plainSummary}
            </p>
            <p className="flex items-start gap-1.5 text-xs text-amber-800">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
              <span>{customResult.watchOut}</span>
            </p>
          </div>
        )}
      </div>

      {/* Clause Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((clause) => (
          <div
            key={clause.id}
            className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-700">
                  {clause.category}
                </span>
                <Scale className="h-4 w-4 text-zinc-400" />
              </div>

              <h3 className="mt-2.5 text-base font-bold text-zinc-900">
                {clause.title}
              </h3>

              <div className="mt-3 rounded-xl bg-zinc-100 p-3 text-xs italic text-zinc-600">
                <span className="not-italic font-semibold text-zinc-500">
                  Lawyer-ese:{" "}
                </span>
                &ldquo;{clause.jargonText}&rdquo;
              </div>

              <div className="mt-3 rounded-xl bg-teal-50 p-3 text-xs leading-relaxed text-teal-950">
                <span className="font-semibold text-teal-800">
                  <Sparkles className="mr-1 inline h-3.5 w-3.5" />
                  Human-Speak:{" "}
                </span>
                {clause.humanTranslation}
              </div>

              <div className="mt-4 space-y-2 text-xs">
                {clause.covered.map((item) => (
                  <p key={item} className="flex items-start gap-2 text-zinc-700">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                    <span>{item}</span>
                  </p>
                ))}
                {clause.notCovered.map((item) => (
                  <p key={item} className="flex items-start gap-2 text-rose-700">
                    <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
                    <span>{item}</span>
                  </p>
                ))}
              </div>
            </div>

            <div className="mt-4 border-t border-zinc-100 pt-3 text-xs font-medium text-teal-800">
              Tip: {clause.trustTip}
            </div>
          </div>
        ))}
      </div>

      {/* Claim Timeline & Rejection Truth */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex items-center gap-2">
            <Timer className="h-5 w-5 text-teal-600" />
            <h2 className="text-base font-bold text-zinc-900">
              48-Hour Transparent Claim Track
            </h2>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {CLAIM_TIMELINE.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-zinc-100 bg-zinc-50 p-4"
              >
                <span className="text-xs font-bold text-teal-700">
                  {item.step}
                </span>
                <p className="mt-1 text-sm font-bold text-zinc-900">
                  {item.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 lg:col-span-5">
          <div className="flex items-center gap-2 text-rose-900">
            <ShieldAlert className="h-5 w-5 text-rose-600" />
            <h2 className="text-base font-bold">Why Claims Actually Fail</h2>
          </div>
          <ul className="mt-3 space-y-2 text-xs text-rose-950">
            <li>
              <strong>1. Hiding smoking/vaping:</strong> Always disclose upfront
              so your policy is bulletproof.
            </li>
            <li>
              <strong>2. Unaware nominees:</strong> Store your Trusted Circle in
              your Google Vault so family knows.
            </li>
            <li>
              <strong>3. Missed autopay:</strong> 30-day grace shield prevents
              accidental lapses.
            </li>
          </ul>
          <Link
            href="/coach"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-rose-900 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            Still skeptical? Ask the AI Coach <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
