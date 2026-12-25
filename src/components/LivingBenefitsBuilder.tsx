"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Check,
  Coffee,
  HeartHandshake,
  Info,
  Sparkles,
  Zap,
} from "lucide-react";
import { useProtection } from "@/context/ProtectionContext";
import { formatMoney, LIVING_RIDERS } from "@/lib/insuranceData";

export function LivingBenefitsBuilder() {
  const {
    currency,
    enabledRiders,
    toggleRider,
    calculation,
    protectionCredits,
  } = useProtection();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Modular Living Benefits
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Toggle benefits you can actually use while alive—like paycheck
            backup, parent care, and student loan protection.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5">
          <Coffee className="h-5 w-5 text-teal-700" />
          <div className="text-xs">
            <p className="font-bold text-teal-950">
              {formatMoney(calculation.finalMonthlyTotal, currency)}/mo total
            </p>
            <p className="text-teal-700">
              {calculation.coffeeEquivalent} • {enabledRiders.length} active
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {LIVING_RIDERS.map((rider) => {
          const active = enabledRiders.includes(rider.id);
          const price =
            currency === "INR" ? rider.monthlyCostINR : rider.monthlyCostUSD;

          return (
            <div
              key={rider.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                active
                  ? "border-teal-500 bg-white shadow-sm"
                  : "border-zinc-200 bg-white hover:border-zinc-300"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
                      <Zap className="h-3 w-3 text-teal-600" /> {rider.badge}
                    </span>
                    <h2 className="mt-2 text-lg font-bold text-zinc-900">
                      {rider.name}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleRider(rider.id)}
                    aria-pressed={active}
                    className={`flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                      active
                        ? "bg-teal-600 text-white hover:bg-teal-700"
                        : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                    }`}
                  >
                    {active ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Added (+
                        {formatMoney(price, currency)})
                      </>
                    ) : (
                      <>+ Add ({formatMoney(price, currency)}/mo)</>
                    )}
                  </button>
                </div>

                <p className="mt-1.5 text-sm text-zinc-600">{rider.tagline}</p>

                <div className="mt-3 rounded-xl bg-teal-50 px-3 py-2 text-xs font-medium text-teal-900">
                  <Sparkles className="mr-1 inline h-3.5 w-3.5 text-teal-600" />
                  {rider.livingBenefit}
                </div>

                <ul className="mt-4 space-y-1.5 text-xs text-zinc-600">
                  {rider.whatItCovers.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 border-t border-zinc-100 pt-3 text-xs text-zinc-500">
                <span className="font-semibold text-zinc-700">
                  <Info className="mr-1 inline h-3.5 w-3.5 text-amber-500" />
                  Honest exclusion:
                </span>{" "}
                {rider.honestExclusion}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm md:grid-cols-12">
        <div className="space-y-2 md:col-span-7">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
            <Activity className="h-3.5 w-3.5" /> Wellness Cashback Engine
          </div>
          <h2 className="text-lg font-bold text-zinc-900">
            Stay healthy, earn credits, lower your monthly cost
          </h2>
          <p className="text-xs leading-relaxed text-zinc-600">
            You currently have{" "}
            <strong className="text-zinc-900">
              {protectionCredits} Protection Credits
            </strong>{" "}
            saving{" "}
            <strong className="text-teal-700">
              -{formatMoney(calculation.creditDiscount, currency)}/mo
            </strong>{" "}
            (up to 25% off).
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link
              href="/vault"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              <HeartHandshake className="h-4 w-4" />
              Claim Today&apos;s Check-In in Vault
            </Link>
            <Link
              href="/translator"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              Next: Plain-English Rules <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="space-y-2 rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-xs md:col-span-5">
          <p className="font-semibold text-zinc-500">Transparent Price Receipt</p>
          <div className="flex justify-between text-zinc-700">
            <span>
              Base Youth Shield ({formatMoney(calculation.recommendedCover, currency)})
            </span>
            <span>{formatMoney(calculation.baseMonthlyPremium, currency)}</span>
          </div>
          <div className="flex justify-between text-zinc-700">
            <span>Living Riders ({enabledRiders.length} active)</span>
            <span>+{formatMoney(calculation.ridersMonthlyTotal, currency)}</span>
          </div>
          <div className="flex justify-between text-teal-700">
            <span>Wellness Credit Discount</span>
            <span>-{formatMoney(calculation.creditDiscount, currency)}</span>
          </div>
          <div className="flex justify-between border-t border-zinc-200 pt-2 text-sm font-bold text-zinc-900">
            <span>Your Monthly Total</span>
            <span>{formatMoney(calculation.finalMonthlyTotal, currency)}/mo</span>
          </div>
        </div>
      </div>
    </div>
  );
}
