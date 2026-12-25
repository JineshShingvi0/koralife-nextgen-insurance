"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import {
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { computeAgeFromDob } from "@/lib/validation";

interface GoogleSignInModalProps {
  open: boolean;
  onClose: () => void;
}

export function GoogleSignInModal({ open, onClose }: GoogleSignInModalProps) {
  const [googleConfigured, setGoogleConfigured] = useState<boolean | null>(
    null
  );
  const [callbackUrl, setCallbackUrl] = useState(
    "http://localhost:3000/api/auth/callback/google"
  );
  const [authTab, setAuthTab] = useState<"google" | "password">("google");
  const [passwordMode, setPasswordMode] = useState<"signin" | "register">(
    "signin"
  );

  // Google Demo preview state
  const [demoName, setDemoName] = useState("Alex Rivera");
  const [demoEmail, setDemoEmail] = useState("alex.rivera@gmail.com");

  // Email + Password + Age verification state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");

  const [loading, setLoading] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const err = params.get("error");
    if (err) {
      setAuthError(
        err === "OAuthCallback"
          ? "Google sign-in session expired or cookies were blocked. Please try again in a normal browser tab."
          : `Sign-in returned: ${err}. Please try again.`
      );
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    fetch("/api/auth/config")
      .then((res) => res.json())
      .then((data: { googleConfigured: boolean; callbackUrl: string }) => {
        setGoogleConfigured(data.googleConfigured);
        setCallbackUrl(data.callbackUrl);
      })
      .catch(() => setGoogleConfigured(false));
  }, [open]);

  if (!open) return null;

  const detectedAge = dateOfBirth ? computeAgeFromDob(dateOfBirth) : null;
  const isMinorPreview = detectedAge !== null && detectedAge < 18;

  async function handleRealGoogle() {
    setAuthError(null);
    setLoading(true);
    await signIn("google", { callbackUrl: "/vault" });
  }

  async function handleDemoGoogle(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);
    const res = await signIn("google-demo", {
      name: demoName,
      email: demoEmail,
      redirect: false,
    });
    setLoading(false);
    if (res?.ok) {
      onClose();
      window.location.reload();
    } else {
      setAuthError("Unable to start Google preview session.");
    }
  }

  async function handlePasswordAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);

    try {
      if (passwordMode === "register") {
        const regRes = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            email,
            password,
            dateOfBirth,
          }),
        });
        const regData = (await regRes.json()) as { error?: string };
        if (!regRes.ok) {
          setAuthError(regData.error || "Unable to create account.");
          setLoading(false);
          return;
        }
      }

      const signRes = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (signRes?.ok) {
        onClose();
        window.location.href = "/vault";
      } else {
        setAuthError("Invalid email or password.");
      }
    } catch {
      setAuthError("Authentication error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-lg p-2 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-zinc-900">
              Sign in to Kora Vault
            </h3>
            <p className="text-xs text-zinc-500">
              Encrypted accounts with age &amp; guardian verification
            </p>
          </div>
        </div>

        {/* Method Switcher */}
        <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl border border-zinc-200 bg-zinc-100 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setAuthTab("google");
              setAuthError(null);
            }}
            className={`rounded-lg py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
              authTab === "google"
                ? "bg-white text-zinc-900 shadow-sm"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            Google Account
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthTab("password");
              setAuthError(null);
            }}
            className={`rounded-lg py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
              authTab === "password"
                ? "bg-white text-zinc-900 shadow-sm"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            Email &amp; Password
          </button>
        </div>

        {authError && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
            {authError}
          </div>
        )}

        {authTab === "google" ? (
          googleConfigured ? (
            <div className="space-y-4">
              <button
                type="button"
                onClick={handleRealGoogle}
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm font-semibold text-zinc-800 shadow-sm transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-60"
              >
                <GoogleGlyph />
                {loading ? "Redirecting to Google..." : "Continue with Google"}
              </button>
              <div className="flex items-center gap-2 rounded-xl bg-teal-50 px-3 py-2 text-xs text-teal-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
                <span>Live Google OAuth 2.0 is active.</span>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                <div className="flex items-start gap-2">
                  <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div>
                    <p className="font-semibold">
                      Quick local Google sign-in active
                    </p>
                    <p className="mt-1 text-amber-800">
                      Sign in immediately below, or add Google OAuth keys in
                      .env.local anytime.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowSetup((v) => !v)}
                      className="mt-1.5 font-semibold text-amber-950 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    >
                      {showSetup
                        ? "Hide setup steps"
                        : "Show Google OAuth setup"}
                    </button>
                  </div>
                </div>

                {showSetup && (
                  <div className="mt-3 space-y-2 rounded-lg bg-white p-3 text-xs text-zinc-700 shadow-sm">
                    <p className="font-semibold text-zinc-900">
                      1. Google Cloud Console → OAuth 2.0 Client ID (Web)
                    </p>
                    <p className="break-all">
                      Redirect URI:{" "}
                      <code className="rounded bg-zinc-100 px-1 py-0.5 text-teal-700">
                        {callbackUrl}
                      </code>
                    </p>
                    <pre className="overflow-x-auto rounded-lg bg-zinc-900 p-2 text-xs text-teal-300">
                      {`GOOGLE_CLIENT_ID=your_client_id\nGOOGLE_CLIENT_SECRET=your_secret`}
                    </pre>
                  </div>
                )}
              </div>

              <form onSubmit={handleDemoGoogle} className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-600">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={demoName}
                    onChange={(e) => setDemoName(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm text-zinc-900 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-600">
                    Google Email
                  </label>
                  <input
                    type="email"
                    required
                    value={demoEmail}
                    onChange={(e) => setDemoEmail(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm text-zinc-900 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-60"
                >
                  <GoogleGlyph />
                  {loading
                    ? "Signing in..."
                    : "Continue with Google (Local Preview)"}
                </button>
              </form>
            </div>
          )
        ) : (
          <form onSubmit={handlePasswordAuth} className="space-y-3">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-zinc-700">
                {passwordMode === "signin"
                  ? "Sign in with email"
                  : "Create protected account"}
              </span>
              <button
                type="button"
                onClick={() => {
                  setPasswordMode((m) =>
                    m === "signin" ? "register" : "signin"
                  );
                  setAuthError(null);
                }}
                className="font-semibold text-teal-700 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              >
                {passwordMode === "signin"
                  ? "New here? Create account"
                  : "Already registered? Sign in"}
              </button>
            </div>

            {passwordMode === "register" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm text-zinc-900 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm text-zinc-900 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600">
                Password (8+ characters, hashed with scrypt)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm text-zinc-900 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20"
              />
            </div>

            {passwordMode === "register" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600">
                  Date of Birth (Age Verification)
                </label>
                <input
                  type="date"
                  required
                  value={dateOfBirth}
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm text-zinc-900 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20"
                />
                {isMinorPreview && (
                  <p className="mt-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-900">
                    Under 18 detected ({detectedAge} yrs): you&apos;ll complete
                    a parent/guardian consent form inside your Vault.
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-60"
            >
              <Mail className="h-4 w-4" />
              {loading
                ? "Please wait..."
                : passwordMode === "signin"
                ? "Sign In"
                : "Create Account"}
            </button>
          </form>
        )}

        <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4 text-xs text-zinc-500">
          <span className="flex items-center gap-1">
            <Lock className="h-3.5 w-3.5 text-teal-600" /> Salted scrypt hashing
          </span>
          <span className="flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-teal-600" /> SQL-safe Vault
          </span>
        </div>
      </div>
    </div>
  );
}

function GoogleGlyph() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M21.35 11.1H12v3.8h5.35c-.23 1.25-.94 2.3-2 3.01v2.5h3.23c1.89-1.74 2.97-4.3 2.97-7.31 0-.67-.06-1.32-.2-2Z"
      />
      <path
        fill="currentColor"
        opacity="0.7"
        d="M12 22c2.7 0 4.96-.9 6.62-2.43l-3.23-2.5c-.9.6-2.05.96-3.39.96-2.61 0-4.82-1.76-5.61-4.13H3.06v2.58C4.71 19.76 8.1 22 12 22Z"
      />
    </svg>
  );
}
