import { mkdirSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import {
  computeAgeFromDob,
  hashPassword,
  normalizeEmail,
  verifyPassword,
} from "./security";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "koralife.db");

let dbInstance: DatabaseSync | null = null;

function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      image TEXT,
      password_hash TEXT,
      auth_provider TEXT NOT NULL DEFAULT 'credentials',
      date_of_birth TEXT,
      verified_age INTEGER,
      is_minor INTEGER NOT NULL DEFAULT 0,
      age_verified INTEGER NOT NULL DEFAULT 0,
      parent_consent_status TEXT NOT NULL DEFAULT 'not_required',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS parent_consents (
      id TEXT PRIMARY KEY,
      user_email TEXT NOT NULL,
      minor_age INTEGER NOT NULL,
      parent_name TEXT NOT NULL,
      parent_email TEXT NOT NULL,
      parent_phone TEXT NOT NULL,
      relationship TEXT NOT NULL,
      consent_statement TEXT NOT NULL,
      signature_text TEXT NOT NULL,
      consented_at TEXT NOT NULL,
      FOREIGN KEY (user_email) REFERENCES users(email) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS protection_profiles (
      user_email TEXT PRIMARY KEY,
      currency TEXT NOT NULL DEFAULT 'USD',
      age INTEGER NOT NULL DEFAULT 25,
      monthly_income INTEGER NOT NULL DEFAULT 4200,
      dependents_support INTEGER NOT NULL DEFAULT 400,
      total_debt INTEGER NOT NULL DEFAULT 18000,
      enabled_riders TEXT NOT NULL,
      nominees TEXT NOT NULL,
      wellness_streak_days INTEGER NOT NULL DEFAULT 7,
      protection_credits INTEGER NOT NULL DEFAULT 40,
      last_check_in_date TEXT,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_email) REFERENCES users(email) ON DELETE CASCADE
    );
  `);
  dbInstance = db;
  return db;
}

export type ParentConsentStatus = "not_required" | "pending" | "approved";

export interface SafeUserAccount {
  id: string;
  email: string;
  name: string;
  image: string | null;
  authProvider: string;
  hasPassword: boolean;
  dateOfBirth: string | null;
  verifiedAge: number | null;
  isMinor: boolean;
  ageVerified: boolean;
  parentConsentStatus: ParentConsentStatus;
  parentConsent: {
    parentName: string;
    parentEmail: string;
    relationship: string;
    consentedAt: string;
  } | null;
}

function mapUserRow(
  row: Record<string, unknown>,
  consentRow?: Record<string, unknown>
): SafeUserAccount {
  return {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    image: row.image ? String(row.image) : null,
    authProvider: String(row.auth_provider || "credentials"),
    hasPassword: Boolean(row.password_hash),
    dateOfBirth: row.date_of_birth ? String(row.date_of_birth) : null,
    verifiedAge:
      typeof row.verified_age === "number" ? row.verified_age : null,
    isMinor: Number(row.is_minor) === 1,
    ageVerified: Number(row.age_verified) === 1,
    parentConsentStatus:
      (String(row.parent_consent_status) as ParentConsentStatus) ||
      "not_required",
    parentConsent: consentRow
      ? {
          parentName: String(consentRow.parent_name),
          parentEmail: String(consentRow.parent_email),
          relationship: String(consentRow.relationship),
          consentedAt: String(consentRow.consented_at),
        }
      : null,
  };
}

export function upsertOAuthUser(params: {
  email: string;
  name: string;
  image?: string;
  authProvider: string;
}): SafeUserAccount {
  const db = getDb();
  const email = normalizeEmail(params.email);
  const now = new Date().toISOString();

  const existing = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email);

  if (!existing) {
    const id = randomUUID();
    db.prepare(
      `INSERT INTO users (
        id, email, name, image, auth_provider,
        is_minor, age_verified, parent_consent_status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 0, 0, 'not_required', ?, ?)`
    ).run(
      id,
      email,
      params.name.trim() || "Member",
      params.image ?? null,
      params.authProvider,
      now,
      now
    );
  } else {
    db.prepare(
      `UPDATE users
       SET name = ?, image = COALESCE(?, image), updated_at = ?
       WHERE email = ?`
    ).run(
      params.name.trim() || String(existing.name),
      params.image ?? null,
      now,
      email
    );
  }

  return getUserAccountByEmail(email)!;
}

export function registerPasswordUser(params: {
  email: string;
  name: string;
  password: string;
  dateOfBirth: string;
}): SafeUserAccount {
  const db = getDb();
  const email = normalizeEmail(params.email);
  const computedAge = computeAgeFromDob(params.dateOfBirth);
  if (computedAge === null) {
    throw new Error("Please enter a valid date of birth.");
  }

  const existing = db
    .prepare("SELECT id, password_hash FROM users WHERE email = ?")
    .get(email);
  if (existing && existing.password_hash) {
    throw new Error("An account with this email already exists.");
  }

  const passwordHash = hashPassword(params.password);
  const isMinor = computedAge < 18 ? 1 : 0;
  const parentStatus: ParentConsentStatus = isMinor ? "pending" : "not_required";
  const now = new Date().toISOString();

  if (existing) {
    db.prepare(
      `UPDATE users
       SET name = ?, password_hash = ?, date_of_birth = ?, verified_age = ?,
           is_minor = ?, age_verified = 1, parent_consent_status = ?, updated_at = ?
       WHERE email = ?`
    ).run(
      params.name.trim(),
      passwordHash,
      params.dateOfBirth,
      computedAge,
      isMinor,
      parentStatus,
      now,
      email
    );
  } else {
    db.prepare(
      `INSERT INTO users (
        id, email, name, password_hash, auth_provider,
        date_of_birth, verified_age, is_minor, age_verified,
        parent_consent_status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, 'credentials', ?, ?, ?, 1, ?, ?, ?)`
    ).run(
      randomUUID(),
      email,
      params.name.trim(),
      passwordHash,
      params.dateOfBirth,
      computedAge,
      isMinor,
      parentStatus,
      now,
      now
    );
  }

  return getUserAccountByEmail(email)!;
}

export function authenticatePasswordUser(
  rawEmail: string,
  password: string
): SafeUserAccount | null {
  const db = getDb();
  const email = normalizeEmail(rawEmail);
  const row = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!row || typeof row.password_hash !== "string") return null;

  const valid = verifyPassword(password, row.password_hash);
  if (!valid) return null;

  return getUserAccountByEmail(email);
}

export function getUserAccountByEmail(rawEmail: string): SafeUserAccount | null {
  const db = getDb();
  const email = normalizeEmail(rawEmail);
  const row = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!row) return null;

  const consentRow = db
    .prepare(
      `SELECT parent_name, parent_email, relationship, consented_at
       FROM parent_consents
       WHERE user_email = ?
       ORDER BY consented_at DESC
       LIMIT 1`
    )
    .get(email);

  return mapUserRow(row, consentRow);
}

export function verifyUserAge(params: {
  email: string;
  dateOfBirth: string;
}): SafeUserAccount {
  const db = getDb();
  const email = normalizeEmail(params.email);
  const age = computeAgeFromDob(params.dateOfBirth);
  if (age === null) {
    throw new Error("Please provide a valid date of birth (YYYY-MM-DD).");
  }

  const existing = db
    .prepare("SELECT id, parent_consent_status FROM users WHERE email = ?")
    .get(email);
  if (!existing) {
    throw new Error("User record not found.");
  }

  const isMinor = age < 18 ? 1 : 0;
  const currentStatus = String(existing.parent_consent_status);
  const nextConsentStatus: ParentConsentStatus = isMinor
    ? currentStatus === "approved"
      ? "approved"
      : "pending"
    : "not_required";

  db.prepare(
    `UPDATE users
     SET date_of_birth = ?, verified_age = ?, is_minor = ?,
         age_verified = 1, parent_consent_status = ?, updated_at = ?
     WHERE email = ?`
  ).run(
    params.dateOfBirth,
    age,
    isMinor,
    nextConsentStatus,
    new Date().toISOString(),
    email
  );

  return getUserAccountByEmail(email)!;
}

export function recordParentConsent(params: {
  userEmail: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  relationship: "Mother" | "Father" | "Legal Guardian";
  signatureText: string;
}): SafeUserAccount {
  const db = getDb();
  const email = normalizeEmail(params.userEmail);
  const parentEmail = normalizeEmail(params.parentEmail);
  const user = getUserAccountByEmail(email);

  if (!user) {
    throw new Error("User record not found.");
  }
  if (!user.ageVerified || user.verifiedAge === null) {
    throw new Error("Verify date of birth before submitting parental consent.");
  }
  if (!user.isMinor) {
    throw new Error("Parental consent is only required for users under 18.");
  }
  if (parentEmail === email) {
    throw new Error(
      "Parent or guardian email must be different from the minor's email."
    );
  }

  const now = new Date().toISOString();
  const statement =
    "I confirm I am the parent or legal guardian of this minor and consent to their KoraLife protection account.";

  db.prepare(
    `INSERT INTO parent_consents (
      id, user_email, minor_age, parent_name, parent_email, parent_phone,
      relationship, consent_statement, signature_text, consented_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    randomUUID(),
    email,
    user.verifiedAge,
    params.parentName.trim(),
    parentEmail,
    params.parentPhone.trim(),
    params.relationship,
    statement,
    params.signatureText.trim(),
    now
  );

  db.prepare(
    `UPDATE users
     SET parent_consent_status = 'approved', updated_at = ?
     WHERE email = ?`
  ).run(now, email);

  return getUserAccountByEmail(email)!;
}

export function getProfileRow(userEmail: string): Record<string, unknown> | undefined {
  const db = getDb();
  return db
    .prepare("SELECT * FROM protection_profiles WHERE user_email = ?")
    .get(normalizeEmail(userEmail));
}

export function upsertProfileRow(params: {
  userEmail: string;
  currency: string;
  age: number;
  monthlyIncome: number;
  dependentsSupport: number;
  totalDebt: number;
  enabledRidersJson: string;
  nomineesJson: string;
  wellnessStreakDays: number;
  protectionCredits: number;
  lastCheckInDate: string | null;
}): void {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO protection_profiles (
      user_email, currency, age, monthly_income, dependents_support, total_debt,
      enabled_riders, nominees, wellness_streak_days, protection_credits,
      last_check_in_date, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_email) DO UPDATE SET
      currency = excluded.currency,
      age = excluded.age,
      monthly_income = excluded.monthly_income,
      dependents_support = excluded.dependents_support,
      total_debt = excluded.total_debt,
      enabled_riders = excluded.enabled_riders,
      nominees = excluded.nominees,
      wellness_streak_days = excluded.wellness_streak_days,
      protection_credits = excluded.protection_credits,
      last_check_in_date = excluded.last_check_in_date,
      updated_at = excluded.updated_at`
  ).run(
    normalizeEmail(params.userEmail),
    params.currency,
    params.age,
    params.monthlyIncome,
    params.dependentsSupport,
    params.totalDebt,
    params.enabledRidersJson,
    params.nomineesJson,
    params.wellnessStreakDays,
    params.protectionCredits,
    params.lastCheckInDate,
    now
  );
}
