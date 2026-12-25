"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Shield,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import { useProtection } from "@/context/ProtectionContext";
import { formatMoney } from "@/lib/insuranceData";

export function GapSimulator() {
  const {
    currency,
    age,
    setAge,
    monthlyIncome,
    setMonthlyIncome,
    dependentsSupport,
    setDependentsSupport,
    totalDebt,
    setTotalDebt,
    calculation,
    applyPreset,
  } = useProtection();

  const isINR = currency === "INR";

  const presets = isINR
    ? [
        {
          label: "23yo Freelancer • No Debt",
          age: 23,
          monthlyIncome: 65000,
          dependentsSupport: 0,
          totalDebt: 0,
        },
        {
          label: "26yo Supporting Parents + Loan",
          age: 26,
          monthlyIncome: 110000,
          dependentsSupport: 25000,
          totalDebt: 1200000,
        },
        {
          label: "30yo Home Loan + Family",
          age: 30,
          monthlyIncome: 165000,
          dependentsSupport: 35000,
          totalDebt: 3500000,
        },
      ]
    : [
        {
          label: "23yo Creator • Zero Debt",
          age: 23,
          monthlyIncome: 3400,
          dependentsSupport: 0,
          totalDebt: 0,
        },
        {
          label: "26yo Loans + Helping Mom",
          age: 26,
          monthlyIncome: 5200,
          dependentsSupport: 500,
          totalDebt: 28000,
        },
        {
          label: "30yo Mortgage + Family",
          age: 30,
          monthlyIncome: 7800,
          dependentsSupport: 1200,
          totalDebt: 95000,
        },
      ];

  const totalBreakdown =
    calculation.breakdown.debtShield +
      calculation.breakdown.parentBuffer +
      calculation.breakdown.incomeBridge || 1;

  const debtPct = Math.round(
    (calculation.breakdown.debtShield / totalBreakdown) * 100
  );
  const parentPct = Math.round(
    (calculation.breakdown.parentBuffer / totalBreakdown) * 100
  );
  const incomePct = Math.max(0, 100 - debtPct - parentPct);

  const verdictStyle =
    calculation.honestNeedVerdict.level === "Essential Now"
      ? "border-teal-200 bg-teal-50 text-teal-950"
      : calculation.honestNeedVerdict.level === "Smart Lock-In"
      ? "border-sky-200 bg-sky-50 text-sky-950"
      : "border-amber-200 bg-amber-50 text-amber-950";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Do You Even Need Life Insurance?
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Slide 4 simple numbers below. We&apos;ll give you an honest answer—even
            if that answer is &ldquo;not yet.&rdquo;
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPreset(p)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-teal-400 hover:bg-teal-50 hover:text-teal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm lg:col-span-7">
          <SliderField
            label="Your Age"
            helper="Under 18? A parent/guardian consent form is required in Vault"
            valueDisplay={`${age} yrs`}
            min={13}
            max={45}
            step={1}
            value={age}
            onChange={setAge}
          />
          {age < 18 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              <strong>Under 18 Notice:</strong> You can explore and simulate
              freely, and a parent or legal guardian will complete consent in{" "}
              <Link href="/vault" className="font-semibold underline">
                Google Vault
              </Link>{" "}
              before saving a plan.
            </div>
          )}

          <SliderField
            label="Your Monthly Take-Home Income"
            helper="Salary, freelance, or creator earnings"
            valueDisplay={formatMoney(monthlyIncome, currency)}
            min={0}
            max={isINR ? 300000 : 15000}
            step={isINR ? 5000 : 250}
            value={monthlyIncome}
            onChange={setMonthlyIncome}
          />

          <SliderField
            label="Monthly Support You Send Parents / Family"
            helper="Rent, groceries, EMI help, or family medical buffer"
            valueDisplay={formatMoney(dependentsSupport, currency)}
            min={0}
            max={isINR ? 100000 : 4000}
            step={isINR ? 2500 : 100}
            value={dependentsSupport}
            onChange={setDependentsSupport}
          />

          <SliderField
            label="Total Co-Signed or Personal Debt"
            helper="Student loans, car loans, or family co-signed debt"
            valueDisplay={formatMoney(totalDebt, currency)}
            min={0}
            max={isINR ? 6000000 : 200000}
            step={isINR ? 100000 : 2500}
            value={totalDebt}
            onChange={setTotalDebt}
          />
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className={`rounded-2xl border p-5 ${verdictStyle}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-semibold">
                {calculation.honestNeedVerdict.level === "Optional / Wait" ? (
                  <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
                )}
                Verdict: {calculation.honestNeedVerdict.level}
              </span>
              <span className="text-xs font-medium opacity-75">
                Zero-pressure math
              </span>
            </div>
            <h2 className="mt-3 text-base font-bold">
              {calculation.honestNeedVerdict.headline}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed opacity-90">
              {calculation.honestNeedVerdict.reason}
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-teal-700">
                  Recommended Shield
                </p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-zinc-900">
                  {formatMoney(calculation.recommendedCover, currency)}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  From {formatMoney(calculation.finalMonthlyTotal, currency)}/mo
                  ({calculation.coffeeEquivalent})
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                <Shield className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-5">
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
                <div
                  style={{ width: `${debtPct}%` }}
                  className="bg-amber-400 transition-[width]"
                  title="Debt Shield"
                />
                <div
                  style={{ width: `${parentPct}%` }}
                  className="bg-sky-500 transition-[width]"
                  title="Parent Buffer"
                />
                <div
                  style={{ width: `${incomePct}%` }}
                  className="bg-teal-500 transition-[width]"
                  title="Income Bridge"
                />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-zinc-600">
                <div>
                  <span className="inline-block h-2 w-2 rounded-full bg-amber-400" />{" "}
                  Debt
                  <p className="font-semibold text-zinc-900">
                    {formatMoney(calculation.breakdown.debtShield, currency)}
                  </p>
                </div>
                <div>
                  <span className="inline-block h-2 w-2 rounded-full bg-sky-500" />{" "}
                  Parents 5yr
                  <p className="font-semibold text-zinc-900">
                    {formatMoney(calculation.breakdown.parentBuffer, currency)}
                  </p>
                </div>
                <div>
                  <span className="inline-block h-2 w-2 rounded-full bg-teal-500" />{" "}
                  Income
                  <p className="font-semibold text-zinc-900">
                    {formatMoney(calculation.breakdown.incomeBridge, currency)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-teal-600" />
                <h3 className="text-sm font-bold text-zinc-900">
                  Youth Rate-Lock Advantage
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                <TrendingDown className="h-3.5 w-3.5" /> Save{" "}
                {calculation.lifetimeSavingsPercent}%
              </span>
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              <div>
                <div className="mb-1 flex justify-between font-medium text-zinc-700">
                  <span>Lock today at age {age}</span>
                  <span className="font-bold text-teal-700">
                    {formatMoney(calculation.baseMonthlyPremium, currency)}/mo
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-zinc-100">
                  <div
                    className="h-2.5 rounded-full bg-teal-600 transition-[width]"
                    style={{
                      width: `${Math.max(
                        30,
                        Math.round(
                          (calculation.baseMonthlyPremium /
                            Math.max(1, calculation.rateLock10YrCost)) *
                            100
                        )
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between font-medium text-zinc-500">
                  <span>Wait until age {age + 10}</span>
                  <span className="font-bold text-zinc-700">
                    {formatMoney(calculation.rateLock10YrCost, currency)}/mo
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-zinc-200" />
              </div>
            </div>

            <p className="mt-3 flex items-center gap-1.5 text-xs text-zinc-500">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-teal-600" />
              Your base rate stays frozen even if your health changes later.
            </p>
          </div>

          <Link
            href="/benefits"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            Next: Pick Living Benefits <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function SliderField({
  label,
  helper,
  valueDisplay,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  helper: string;
  valueDisplay: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (val: number) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label className="text-sm font-semibold text-zinc-900">{label}</label>
        <span className="text-base font-bold text-teal-700">{valueDisplay}</span>
      </div>
      <p className="mt-0.5 text-xs text-zinc-500">{helper}</p>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
      />
    </div>
  );
}
