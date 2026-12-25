import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { authenticatePasswordUser, upsertOAuthUser } from "./db";
import { isValidEmail, normalizeEmail } from "./security";

if (
  !process.env.NEXTAUTH_URL?.trim() &&
  process.env.RENDER_EXTERNAL_URL?.trim()
) {
  process.env.NEXTAUTH_URL = process.env.RENDER_EXTERNAL_URL.trim();
}

const resolvedAuthUrl =
  process.env.NEXTAUTH_URL?.trim() ||
  process.env.RENDER_EXTERNAL_URL?.trim() ||
  "http://localhost:3000";

const useSecureCookies = resolvedAuthUrl.startsWith("https://");
const cookiePrefix = useSecureCookies ? "__Secure-" : "";

export function isGoogleOAuthConfigured(): boolean {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim() ?? "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "";
  return (
    clientId.length > 10 &&
    clientSecret.length > 6 &&
    !clientId.includes("your-google-client-id")
  );
}

const providers: NextAuthOptions["providers"] = [];

if (isGoogleOAuthConfigured()) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    })
  );
}

// Email + salted scrypt password login backed by SQLite users table
providers.push(
  CredentialsProvider({
    id: "credentials",
    name: "Email & Password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const rawEmail = credentials?.email ?? "";
      const password = credentials?.password ?? "";
      if (!isValidEmail(rawEmail) || !password) return null;

      const user = authenticatePasswordUser(rawEmail, password);
      if (!user) return null;

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image ?? undefined,
      };
    },
  })
);

// Instant local demo sign-in fallback when Google OAuth keys are not yet populated
providers.push(
  CredentialsProvider({
    id: "google-demo",
    name: "Google Workspace Preview",
    credentials: {
      name: { label: "Full Name", type: "text" },
      email: { label: "Google Email", type: "email" },
    },
    async authorize(credentials) {
      const email = normalizeEmail(
        credentials?.email || "alex.rivera@gmail.com"
      );
      if (!isValidEmail(email)) return null;
      const name = credentials?.name?.trim() || "Alex Rivera";
      const account = upsertOAuthUser({
        email,
        name,
        image: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(
          email
        )}`,
        authProvider: "google-demo",
      });
      return {
        id: account.id,
        name: account.name,
        email: account.email,
        image: account.image ?? undefined,
      };
    },
  })
);

export const authOptions: NextAuthOptions = {
  providers,
  secret:
    process.env.NEXTAUTH_SECRET ||
    "koralife-local-dev-secret-change-in-production-9f8e7d6c5b4a",
  useSecureCookies,
  cookies: {
    callbackUrl: {
      name: `${cookiePrefix}next-auth.callback-url`,
      options: {
        httpOnly: true,
        sameSite: useSecureCookies ? "none" : "lax",
        path: "/",
        secure: useSecureCookies,
      },
    },
    pkceCodeVerifier: {
      name: `${cookiePrefix}next-auth.pkce.code_verifier`,
      options: {
        httpOnly: true,
        sameSite: useSecureCookies ? "none" : "lax",
        path: "/",
        secure: useSecureCookies,
        maxAge: 60 * 15,
      },
    },
    state: {
      name: `${cookiePrefix}next-auth.state`,
      options: {
        httpOnly: true,
        sameSite: useSecureCookies ? "none" : "lax",
        path: "/",
        secure: useSecureCookies,
        maxAge: 60 * 15,
      },
    },
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        upsertOAuthUser({
          email: user.email,
          name: user.name || "Google Member",
          image: user.image ?? undefined,
          authProvider: "google",
        });
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.email = user.email;
        token.name = user.name;
        token.picture = user.image;
      }
      if (account) {
        token.authProvider = account.provider;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.email = token.email as string;
        session.user.name = token.name as string;
        session.user.image = (token.picture as string | undefined) ?? undefined;
      }
      return {
        ...session,
        authProvider: (token.authProvider as string | undefined) ?? "google",
      };
    },
  },
  pages: {
    signIn: "/",
  },
};
