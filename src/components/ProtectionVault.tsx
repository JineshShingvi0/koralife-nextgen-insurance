"use client";

import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Flame,
  Lock,
  LogOut,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { useProtection } from "@/context/ProtectionContext";
import { formatMoney, type Nominee } from "@/lib/insuranceData";
import { AgeConsentCard } from "./AgeConsentCard";

export function ProtectionVault() {
  const { data: session } = useSession();
  const {
    account,
    setAccount,
    currency,
    calculation,
    enabledRiders,
    nominees,
    setNominees,
    wellnessStreakDays,
    protectionCredits,
    lastCheckInDate,
    dailyCheckIn,
    persistProfile,
    saving,
    savedMessage,
    saveError,
    setSignInOpen,
  } = useProtection();

  const [newName, setNewName] = useState("");
  const [newRelation, setNewRelation] = useState("Parent");
  const [newShare, setNewShare] = useState(50);

  if (!session?.user?.email) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
          <Lock className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-zinc-900">
          Your Personal Google Vault
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600">
          Sign in with Google to save your custom protection plan, add your
          Trusted Circle nominees, and earn daily Wellness Credits.
        </p>
        <button
          type="button"
          onClick={() => setSignInOpen(true)}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
        >
          <ShieldCheck className="h-4 w-4 text-teal-400" />
          Continue with Google
        </button>
      </div>
    );
  }

  const todayKey = new Date().toISOString().slice(0, 10);
  const checkedInToday = lastCheckInDate === todayKey;
  const totalShare = nominees.reduce((sum, n) => sum + n.sharePercent, 0);

  const minorBlocked = Boolean(
    account?.ageVerified &&
      account.isMinor &&
      account.parentConsentStatus !== "approved"
  );

  const readinessScore = Math.min(
    100,
    (enabledRiders.length > 0 ? 35 : 15) +
      (totalShare === 100 ? 35 : nominees.length > 0 ? 15 : 0) +
      (wellnessStreakDays > 0 ? 30 : 10)
  );

  function handleAddNominee(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    const item: Nominee = {
      id: `nom-${Date.now()}`,
      name: newName.trim(),
      relation: newRelation,
      sharePercent: Math.max(1, Math.min(100, newShare)),
      contactHint: "Digital Vault link ready",
    };
    setNominees([...nominees, item]);
    setNewName("");
  }

  function handleRemoveNominee(id: string) {
    setNominees(nominees.filter((n) => n.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3.5">
          {session.user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={session.user.image}
              alt={session.user.name || "Google User"}
              className="h-12 w-12 rounded-xl border border-zinc-200 object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-lg font-bold text-teal-700">
              {(session.user.name || "U")[0]}
            </div>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold text-zinc-900">
                {session.user.name}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                <UserCheck className="h-3 w-3" />
                {session.authProvider === "google"
                  ? "Verified Google Account"
                  : "Google Preview Session"}
              </span>
            </div>
            <p className="text-xs text-zinc-500">{session.user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => persistProfile()}
            disabled={saving || minorBlocked}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            {saving
              ? "Saving..."
              : minorBlocked
              ? "Parent Consent Needed"
              : "Save Plan to Vault"}
          </button>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </div>

      <AgeConsentCard account={account} onUpdated={setAccount} />

      {saveError && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-800">
          <AlertCircle className="h-4 w-4 text-rose-600" />
          {saveError}
        </div>
      )}

      {savedMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-semibold text-teal-900">
          <CheckCircle2 className="h-4 w-4 text-teal-600" />
          {savedMessage}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-teal-700">
                Vault Readiness Score
              </span>
              <Award className="h-5 w-5 text-teal-600" />
            </div>
            <p className="mt-2 text-4xl font-bold text-zinc-900">
              {readinessScore}%
            </p>
            <div className="mt-3 h-2.5 w-full rounded-full bg-zinc-100">
              <div
                className="h-2.5 rounded-full bg-teal-600 transition-[width]"
                style={{ width: `${readinessScore}%` }}
              />
            </div>
            <p className="mt-3 text-xs text-zinc-600">
              Cover locked:{" "}
              <strong className="text-zinc-900">
                {formatMoney(calculation.recommendedCover, currency)}
              </strong>{" "}
              at{" "}
              <strong className="text-teal-700">
                {formatMoney(calculation.finalMonthlyTotal, currency)}/mo
              </strong>
              .
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-orange-500" />
                <h2 className="text-base font-bold text-zinc-900">
                  Daily Wellness Streak
                </h2>
              </div>
              <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-orange-800">
                {wellnessStreakDays} days
              </span>
            </div>

            <p className="mt-2 text-xs text-zinc-600">
              You have <strong>{protectionCredits} Protection Credits</strong>{" "}
              (saving{" "}
              <strong className="text-teal-700">
                {formatMoney(calculation.creditDiscount, currency)}/mo
              </strong>
              ). Log today&apos;s healthy check-in for +15 credits.
            </p>

            <button
              type="button"
              onClick={dailyCheckIn}
              disabled={checkedInToday}
              className={`mt-4 w-full rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                checkedInToday
                  ? "bg-teal-50 text-teal-800"
                  : "bg-zinc-900 text-white hover:bg-zinc-800"
              }`}
            >
              {checkedInToday
                ? "Checked in today (+15 credits earned)"
                : "Complete Today's Wellness Check-In (+15 Credits)"}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-teal-600" />
              <h2 className="text-base font-bold text-zinc-900">
                Trusted Circle (Nominees)
              </h2>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                totalShare === 100
                  ? "bg-teal-100 text-teal-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              Total Split: {totalShare}%{" "}
              {totalShare === 100 ? "✓" : "(aim for 100%)"}
            </span>
          </div>
          <p className="mt-1 text-xs text-zinc-500">
            Your Trusted Circle gets clear digital instructions so nothing is
            ever lost or delayed.
          </p>

          <div className="mt-4 space-y-2.5">
            {nominees.map((nom) => (
              <div
                key={nom.id}
                className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-zinc-900">
                    {nom.name}{" "}
                    <span className="ml-1 rounded-full bg-white px-2 py-0.5 text-xs font-medium text-zinc-600">
                      {nom.relation}
                    </span>
                  </p>
                  <p className="text-xs text-zinc-500">{nom.contactHint}</p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-teal-700">
                    {nom.sharePercent}%
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveNominee(nom.id)}
                    aria-label={`Remove ${nom.name}`}
                    className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}

            {nominees.length === 0 && (
              <p className="rounded-xl border border-dashed border-zinc-200 p-4 text-center text-xs text-zinc-500">
                No nominees added yet. Add a parent, partner, or sibling below.
              </p>
            )}
          </div>

          <form
            onSubmit={handleAddNominee}
            className="mt-4 grid gap-2.5 border-t border-zinc-100 pt-4 sm:grid-cols-12"
          >
            <input
              type="text"
              placeholder="Name (e.g. Rohan / Mom)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="rounded-xl border border-zinc-200 px-3 py-2 text-xs text-zinc-900 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20 sm:col-span-5"
            />
            <select
              value={newRelation}
              onChange={(e) => setNewRelation(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20 sm:col-span-3"
            >
              <option>Parent</option>
              <option>Partner</option>
              <option>Sibling</option>
              <option>Trusted Friend</option>
            </select>
            <input
              type="number"
              min={1}
              max={100}
              value={newShare}
              onChange={(e) => setNewShare(Number(e.target.value))}
              className="rounded-xl border border-zinc-200 px-3 py-2 text-xs text-zinc-900 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20 sm:col-span-2"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-teal-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 sm:col-span-2"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
