import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
export {
  computeAgeFromDob,
  isValidEmail,
  normalizeEmail,
  sanitizeShortText,
} from "./validation";

const SCRYPT_KEY_LEN = 64;

/**
 * Hash a plaintext password using per-user random 16-byte salt and scrypt.
 * Format: scrypt$<saltHex>$<derivedKeyHex>
 */
export function hashPassword(password: string): string {
  if (typeof password !== "string" || password.length < 8) {
    throw new Error("Password must be at least 8 characters.");
  }
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, SCRYPT_KEY_LEN).toString("hex");
  return `scrypt$${salt}$${derivedKey}`;
}

/**
 * Constant-time password verification against a stored scrypt hash.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash) return false;
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;

  const [, salt, originalHex] = parts;
  if (!salt || !originalHex) return false;

  try {
    const derivedBuf = scryptSync(password, salt, SCRYPT_KEY_LEN);
    const originalBuf = Buffer.from(originalHex, "hex");
    if (derivedBuf.length !== originalBuf.length) return false;
    return timingSafeEqual(derivedBuf, originalBuf);
  } catch {
    return false;
  }
}
