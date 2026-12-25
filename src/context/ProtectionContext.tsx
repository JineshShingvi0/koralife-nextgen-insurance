"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useSession } from "next-auth/react";
import {
  calculateProtection,
  type CurrencyCode,
  type Nominee,
  type ProtectionCalculation,
  type UserProtectionProfile,
} from "@/lib/insuranceData";
import type { SafeUserAccount } from "@/lib/db";

const STORAGE_KEY = "koralife_draft_profile_v1";

interface ProtectionContextValue {
  account: SafeUserAccount | null;
  setAccount: (next: SafeUserAccount | null) => void;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  age: number;
  setAge: (v: number) => void;
  monthlyIncome: number;
  setMonthlyIncome: (v: number) => void;
  dependentsSupport: number;
  setDependentsSupport: (v: number) => void;
  totalDebt: number;
  setTotalDebt: (v: number) => void;
  enabledRiders: string[];
  toggleRider: (id: string) => void;
  applyPreset: (preset: {
    age: number;
    monthlyIncome: number;
    dependentsSupport: number;
    totalDebt: number;
  }) => void;
  nominees: Nominee[];
  setNominees: (next: Nominee[]) => void;
  wellnessStreakDays: number;
  protectionCredits: number;
  lastCheckInDate: string | null;
  calculation: ProtectionCalculation;
  saving: boolean;
  savedMessage: string | null;
  saveError: string | null;
  clearSavedMessage: () => void;
  persistProfile: (overrides?: Partial<UserProtectionProfile>) => Promise<void>;
  dailyCheckIn: () => void;
  signInOpen: boolean;
  setSignInOpen: (open: boolean) => void;
}

const ProtectionContext = createContext<ProtectionContextValue | null>(null);

export function ProtectionProvider({ children }: { children: ReactNode }) {
  const { status } = useSession();
  const [signInOpen, setSignInOpen] = useState(false);
  const [account, setAccount] = useState<SafeUserAccount | null>(null);

  const [currency, setCurrencyState] = useState<CurrencyCode>("USD");
  const [age, setAge] = useState(25);
  const [monthlyIncome, setMonthlyIncome] = useState(4200);
  const [dependentsSupport, setDependentsSupport] = useState(400);
  const [totalDebt, setTotalDebt] = useState(18000);
  const [enabledRiders, setEnabledRiders] = useState<string[]>([
    "income-pause",
    "loan-eraser",
  ]);
  const [nominees, setNominees] = useState<Nominee[]>([
    {
      id: "nom-1",
      name: "Maya (Mom)",
      relation: "Parent",
      sharePercent: 100,
      contactHint: "Trusted family contact added",
    },
  ]);
  const [wellnessStreakDays, setWellnessStreakDays] = useState(7);
  const [protectionCredits, setProtectionCredits] = useState(40);
  const [lastCheckInDate, setLastCheckInDate] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Restore local draft on client mount so state stays synced across page switches
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<UserProtectionProfile>;
        if (parsed.currency === "USD" || parsed.currency === "INR") {
          setCurrencyState(parsed.currency);
        }
        if (typeof parsed.age === "number") setAge(parsed.age);
        if (typeof parsed.monthlyIncome === "number") {
          setMonthlyIncome(parsed.monthlyIncome);
        }
        if (typeof parsed.dependentsSupport === "number") {
          setDependentsSupport(parsed.dependentsSupport);
        }
        if (typeof parsed.totalDebt === "number") setTotalDebt(parsed.totalDebt);
        if (Array.isArray(parsed.enabledRiders)) {
          setEnabledRiders(parsed.enabledRiders);
        }
        if (Array.isArray(parsed.nominees)) setNominees(parsed.nominees);
      }
    } catch {
      // Ignore invalid localStorage payload
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist draft locally whenever key inputs change
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          currency,
          age,
          monthlyIncome,
          dependentsSupport,
          totalDebt,
          enabledRiders,
          nominees,
        })
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [
    hydrated,
    currency,
    age,
    monthlyIncome,
    dependentsSupport,
    totalDebt,
    enabledRiders,
    nominees,
  ]);

  // Load saved profile & account verification state from SQLite when authenticated
  useEffect(() => {
    if (status !== "authenticated") {
      setAccount(null);
      return;
    }
    fetch("/api/profile")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            profile?: UserProtectionProfile;
            account?: SafeUserAccount;
          } | null
        ) => {
          if (data?.account) {
            setAccount(data.account);
          }
          if (!data?.profile) return;
          const p = data.profile;
          setCurrencyState(p.currency);
          setAge(p.age);
          setMonthlyIncome(p.monthlyIncome);
          setDependentsSupport(p.dependentsSupport);
          setTotalDebt(p.totalDebt);
          setEnabledRiders(p.enabledRiders);
          setNominees(p.nominees);
          setWellnessStreakDays(p.wellnessStreakDays);
          setProtectionCredits(p.protectionCredits);
          setLastCheckInDate(p.lastCheckInDate);
        }
      )
      .catch(() => {});
  }, [status]);

  const setCurrency = useCallback(
    (next: CurrencyCode) => {
      if (next === currency) return;
      setCurrencyState(next);
      if (next === "INR") {
        setMonthlyIncome(95000);
        setDependentsSupport(18000);
        setTotalDebt(900000);
      } else {
        setMonthlyIncome(4200);
        setDependentsSupport(400);
        setTotalDebt(18000);
      }
    },
    [currency]
  );

  const toggleRider = useCallback((id: string) => {
    setEnabledRiders((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const applyPreset = useCallback(
    (preset: {
      age: number;
      monthlyIncome: number;
      dependentsSupport: number;
      totalDebt: number;
    }) => {
      setAge(preset.age);
      setMonthlyIncome(preset.monthlyIncome);
      setDependentsSupport(preset.dependentsSupport);
      setTotalDebt(preset.totalDebt);
    },
    []
  );

  const persistProfile = useCallback(
    async (overrides?: Partial<UserProtectionProfile>) => {
      if (status !== "authenticated") {
        setSignInOpen(true);
        return;
      }
      setSaving(true);
      setSavedMessage(null);
      setSaveError(null);
      try {
        const res = await fetch("/api/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            currency,
            age,
            monthlyIncome,
            dependentsSupport,
            totalDebt,
            enabledRiders,
            nominees,
            wellnessStreakDays,
            protectionCredits,
            lastCheckInDate,
            ...overrides,
          }),
        });
        const data = (await res.json()) as {
          error?: string;
          account?: SafeUserAccount;
        };
        if (data.account) setAccount(data.account);
        if (res.ok) {
          setSavedMessage("Saved to your Protection Vault.");
        } else {
          setSaveError(data.error || "Unable to save plan.");
        }
      } finally {
        setSaving(false);
      }
    },
    [
      status,
      currency,
      age,
      monthlyIncome,
      dependentsSupport,
      totalDebt,
      enabledRiders,
      nominees,
      wellnessStreakDays,
      protectionCredits,
      lastCheckInDate,
    ]
  );

  const dailyCheckIn = useCallback(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    if (lastCheckInDate === todayKey) return;
    const nextStreak = wellnessStreakDays + 1;
    const nextCredits = protectionCredits + 15;
    setWellnessStreakDays(nextStreak);
    setProtectionCredits(nextCredits);
    setLastCheckInDate(todayKey);
    void persistProfile({
      wellnessStreakDays: nextStreak,
      protectionCredits: nextCredits,
      lastCheckInDate: todayKey,
    });
  }, [lastCheckInDate, wellnessStreakDays, protectionCredits, persistProfile]);

  const calculation = useMemo(
    () =>
      calculateProtection({
        currency,
        age,
        monthlyIncome,
        dependentsSupport,
        totalDebt,
        enabledRiders,
        protectionCredits,
      }),
    [
      currency,
      age,
      monthlyIncome,
      dependentsSupport,
      totalDebt,
      enabledRiders,
      protectionCredits,
    ]
  );

  const clearSavedMessage = useCallback(() => setSavedMessage(null), []);

  return (
    <ProtectionContext.Provider
      value={{
        account,
        setAccount,
        currency,
        setCurrency,
        age,
        setAge,
        monthlyIncome,
        setMonthlyIncome,
        dependentsSupport,
        setDependentsSupport,
        totalDebt,
        setTotalDebt,
        enabledRiders,
        toggleRider,
        applyPreset,
        nominees,
        setNominees,
        wellnessStreakDays,
        protectionCredits,
        lastCheckInDate,
        calculation,
        saving,
        savedMessage,
        saveError,
        clearSavedMessage,
        persistProfile,
        dailyCheckIn,
        signInOpen,
        setSignInOpen,
      }}
    >
      {children}
    </ProtectionContext.Provider>
  );
}

export function useProtection() {
  const ctx = useContext(ProtectionContext);
  if (!ctx) {
    throw new Error("useProtection must be used within ProtectionProvider");
  }
  return ctx;
}
