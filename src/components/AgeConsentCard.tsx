"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import type { SafeUserAccount } from "@/lib/db";

interface AgeConsentCardProps {
  account: SafeUserAccount | null;
  onUpdated: (account: SafeUserAccount) => void;
}

export function AgeConsentCard({ account, onUpdated }: AgeConsentCardProps) {
  const [dob, setDob] = useState(account?.dateOfBirth || "");
  const [parentName, setParentName] = useState("");
  const [parentEmail, setParentEmail] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [relationship, setRelationship] = useState<
    "Mother" | "Father" | "Legal Guardian"
  >("Mother");
  const [agreed, setAgreed] = useState(false);
  const [signatureText, setSignatureText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!account) return null;

  if (account.ageVerified && !account.isMinor) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 px-5 py-3.5 text-xs">
        <div className="flex items-center gap-2.5 text-teal-900">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
          <span>
            <strong>Age Verified ({account.verifiedAge} yrs):</strong> Eligible
            for standard independent protection planning.
          </span>
        </div>
        <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-teal-800">
          18+ Verified
        </span>
      </div>
    );
  }

  if (
    account.ageVerified &&
    account.isMinor &&
    account.parentConsentStatus === "approved" &&
    account.parentConsent
  ) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 px-5 py-3.5 text-xs">
        <div className="flex items-center gap-2.5 text-teal-900">
          <UserCheck className="h-4 w-4 shrink-0 text-teal-600" />
          <span>
            <strong>Minor Account ({account.verifiedAge} yrs):</strong>{" "}
            Parental consent approved by{" "}
            <strong>{account.parentConsent.parentName}</strong> (
            {account.parentConsent.relationship}).
          </span>
        </div>
        <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-teal-800">
          Guardian Approved
        </span>
      </div>
    );
  }

  async function handleVerifyDob(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/age-consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_age",
          dateOfBirth: dob,
        }),
      });
      const data = (await res.json()) as {
        account?: SafeUserAccount;
        error?: string;
      };
      if (!res.ok || !data.account) {
        setError(data.error || "Unable to verify age.");
        return;
      }
      onUpdated(data.account);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleParentConsent(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/age-consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_parent_consent",
          parentName,
          parentEmail,
          parentPhone,
          relationship,
          agreed,
          signatureText,
        }),
      });
      const data = (await res.json()) as {
        account?: SafeUserAccount;
        error?: string;
      };
      if (!res.ok || !data.account) {
        setError(data.error || "Unable to save parental consent.");
        return;
      }
      onUpdated(data.account);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 shadow-sm">
      {!account.ageVerified ? (
        <form onSubmit={handleVerifyDob} className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900">
                Quick Age Verification Required
              </h2>
              <p className="mt-0.5 text-xs text-zinc-600">
                Confirm your date of birth. Users under 18 require a parent or
                legal guardian consent form before saving plans.
              </p>
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Date of Birth
              </label>
              <input
                type="date"
                required
                value={dob}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setDob(e.target.value)}
                className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !dob}
              className="rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-50"
            >
              {submitting ? "Checking..." : "Verify Age"}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleParentConsent} className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900">
                Parent / Legal Guardian Consent Form (Under 18)
              </h2>
              <p className="mt-0.5 text-xs text-zinc-700">
                Verified age: <strong>{account.verifiedAge} years</strong>. A
                parent or legal guardian must complete and digitally sign this
                consent form to unlock saving your Vault plan.
              </p>
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
              {error}
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Parent / Guardian Full Name
              </label>
              <input
                type="text"
                required
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                placeholder="e.g. Priya Sharma"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Relationship
              </label>
              <select
                value={relationship}
                onChange={(e) =>
                  setRelationship(
                    e.target.value as "Mother" | "Father" | "Legal Guardian"
                  )
                }
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20"
              >
                <option value="Mother">Mother</option>
                <option value="Father">Father</option>
                <option value="Legal Guardian">Legal Guardian</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Parent / Guardian Email
              </label>
              <input
                type="email"
                required
                value={parentEmail}
                onChange={(e) => setParentEmail(e.target.value)}
                placeholder="parent@example.com"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Parent / Guardian Phone
              </label>
              <input
                type="tel"
                required
                value={parentPhone}
                onChange={(e) => setParentPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20"
              />
            </div>
          </div>

          <label className="flex items-start gap-2 rounded-xl border border-amber-200 bg-white p-3 text-xs text-zinc-700">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-teal-600"
            />
            <span>
              I confirm that I am the parent or legal guardian of this minor, I
              have reviewed the KoraLife protection simulator, and I consent to
              creating and saving their Protection Vault account.
            </span>
          </label>

          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1">
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Parent Digital Signature (type full name exact match)
              </label>
              <input
                type="text"
                required
                value={signatureText}
                onChange={(e) => setSignatureText(e.target.value)}
                placeholder={parentName || "Type parent full name"}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4" />
              {submitting ? "Submitting..." : "Approve & Sign Consent"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
