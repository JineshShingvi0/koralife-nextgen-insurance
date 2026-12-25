import type {
  CurrencyCode,
  Nominee,
  UserProtectionProfile,
} from "./insuranceData";
import {
  getProfileRow,
  getUserAccountByEmail,
  upsertOAuthUser,
  upsertProfileRow,
} from "./db";
import { normalizeEmail } from "./security";

export function createDefaultProfile(params: {
  email: string;
  name: string;
  image?: string;
}): UserProtectionProfile {
  return {
    email: normalizeEmail(params.email),
    name: params.name,
    image: params.image,
    currency: "USD",
    age: 25,
    monthlyIncome: 4200,
    dependentsSupport: 400,
    totalDebt: 18000,
    enabledRiders: ["income-pause", "loan-eraser"],
    nominees: [
      {
        id: "nom-1",
        name: "Maya (Mom)",
        relation: "Parent",
        sharePercent: 100,
        contactHint: "Trusted family contact added",
      },
    ],
    wellnessStreakDays: 7,
    protectionCredits: 40,
    lastCheckInDate: null,
    updatedAt: new Date().toISOString(),
  };
}

function rowToProfile(
  row: Record<string, unknown>,
  userMeta: { email: string; name: string; image?: string }
): UserProtectionProfile {
  let enabledRiders: string[] = ["income-pause", "loan-eraser"];
  let nominees: Nominee[] = [];

  try {
    const parsedRiders = JSON.parse(String(row.enabled_riders || "[]"));
    if (Array.isArray(parsedRiders)) {
      enabledRiders = parsedRiders.filter(
        (v): v is string => typeof v === "string"
      );
    }
  } catch {
    // Keep default riders
  }

  try {
    const parsedNominees = JSON.parse(String(row.nominees || "[]"));
    if (Array.isArray(parsedNominees)) {
      nominees = parsedNominees as Nominee[];
    }
  } catch {
    // Keep empty array
  }

  return {
    email: userMeta.email,
    name: userMeta.name,
    image: userMeta.image,
    currency: row.currency === "INR" ? "INR" : "USD",
    age: typeof row.age === "number" ? row.age : 25,
    monthlyIncome:
      typeof row.monthly_income === "number" ? row.monthly_income : 4200,
    dependentsSupport:
      typeof row.dependents_support === "number"
        ? row.dependents_support
        : 400,
    totalDebt: typeof row.total_debt === "number" ? row.total_debt : 18000,
    enabledRiders,
    nominees,
    wellnessStreakDays:
      typeof row.wellness_streak_days === "number"
        ? row.wellness_streak_days
        : 7,
    protectionCredits:
      typeof row.protection_credits === "number" ? row.protection_credits : 40,
    lastCheckInDate: row.last_check_in_date
      ? String(row.last_check_in_date)
      : null,
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

export async function getUserProfile(params: {
  email: string;
  name: string;
  image?: string;
}): Promise<UserProtectionProfile> {
  const email = normalizeEmail(params.email);
  let account = getUserAccountByEmail(email);
  if (!account) {
    account = upsertOAuthUser({
      email,
      name: params.name,
      image: params.image,
      authProvider: "google",
    });
  }

  const row = getProfileRow(email);
  if (!row) {
    const def = createDefaultProfile({
      email,
      name: account.name,
      image: account.image ?? params.image,
    });
    upsertProfileRow({
      userEmail: email,
      currency: def.currency,
      age: def.age,
      monthlyIncome: def.monthlyIncome,
      dependentsSupport: def.dependentsSupport,
      totalDebt: def.totalDebt,
      enabledRidersJson: JSON.stringify(def.enabledRiders),
      nomineesJson: JSON.stringify(def.nominees),
      wellnessStreakDays: def.wellnessStreakDays,
      protectionCredits: def.protectionCredits,
      lastCheckInDate: def.lastCheckInDate,
    });
    return def;
  }

  return rowToProfile(row, {
    email,
    name: account.name,
    image: account.image ?? params.image,
  });
}

export async function saveUserProfile(
  email: string,
  updates: Partial<UserProtectionProfile>
): Promise<UserProtectionProfile> {
  const normalized = normalizeEmail(email);
  const current = await getUserProfile({
    email: normalized,
    name: updates.name || "Member",
    image: updates.image,
  });

  const nextCurrency: CurrencyCode =
    updates.currency === "INR" || updates.currency === "USD"
      ? updates.currency
      : current.currency;

  const merged: UserProtectionProfile = {
    ...current,
    ...updates,
    email: normalized,
    currency: nextCurrency,
    updatedAt: new Date().toISOString(),
  };

  upsertProfileRow({
    userEmail: normalized,
    currency: merged.currency,
    age: merged.age,
    monthlyIncome: merged.monthlyIncome,
    dependentsSupport: merged.dependentsSupport,
    totalDebt: merged.totalDebt,
    enabledRidersJson: JSON.stringify(merged.enabledRiders),
    nomineesJson: JSON.stringify(merged.nominees),
    wellnessStreakDays: merged.wellnessStreakDays,
    protectionCredits: merged.protectionCredits,
    lastCheckInDate: merged.lastCheckInDate,
  });

  return merged;
}
