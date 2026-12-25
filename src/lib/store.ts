import { promises as fs } from "fs";
import path from "path";
import type { UserProtectionProfile } from "./insuranceData";

const DATA_DIR = path.join(process.cwd(), "data");
const VAULT_FILE = path.join(DATA_DIR, "vault.json");

type VaultDatabase = Record<string, UserProtectionProfile>;

async function ensureVaultFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(VAULT_FILE);
  } catch {
    await fs.writeFile(VAULT_FILE, JSON.stringify({}, null, 2), "utf-8");
  }
}

async function readVault(): Promise<VaultDatabase> {
  await ensureVaultFile();
  try {
    const raw = await fs.readFile(VAULT_FILE, "utf-8");
    return JSON.parse(raw) as VaultDatabase;
  } catch {
    return {};
  }
}

async function writeVault(db: VaultDatabase): Promise<void> {
  await ensureVaultFile();
  await fs.writeFile(VAULT_FILE, JSON.stringify(db, null, 2), "utf-8");
}

export function createDefaultProfile(params: {
  email: string;
  name: string;
  image?: string;
}): UserProtectionProfile {
  return {
    email: params.email,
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

export async function getUserProfile(params: {
  email: string;
  name: string;
  image?: string;
}): Promise<UserProtectionProfile> {
  const db = await readVault();
  const key = params.email.toLowerCase();
  if (!db[key]) {
    db[key] = createDefaultProfile(params);
    await writeVault(db);
  }
  return db[key];
}

export async function saveUserProfile(
  email: string,
  updates: Partial<UserProtectionProfile>
): Promise<UserProtectionProfile> {
  const db = await readVault();
  const key = email.toLowerCase();
  const existing =
    db[key] ??
    createDefaultProfile({
      email,
      name: updates.name || "Member",
      image: updates.image,
    });

  const next: UserProtectionProfile = {
    ...existing,
    ...updates,
    email: existing.email,
    updatedAt: new Date().toISOString(),
  };
  db[key] = next;
  await writeVault(db);
  return next;
}
