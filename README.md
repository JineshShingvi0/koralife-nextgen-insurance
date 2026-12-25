# KoraLife — Next-Gen Living Protection Platform

Built around the core challenge: **Making today's young generation understand, trust, and actually value life insurance.**

## Why Young People Ignore Life Insurance (and How KoraLife Solves It)
1. **"Why Care?" Youth Gap Simulator** — Replaces morbid "death math" with real-life paycheck, student/auto loan, and parent-support risk simulation, plus an honest verdict that explicitly tells users when they *don't* need full life cover yet.
2. **Modular Living Benefits** — Turns static death cover into living utility: *Income Pause Shield* (for salaried & freelance income), *Parent Care Safety Net*, *Co-Signer & Loan Eraser*, and *Life-Event Auto-Boost* + Wellness Credits that cut monthly premiums.
3. **Zero-BS Policy Translator & Claim Proof** — Decodes insurance jargon side-by-side into human language, exposes honest exclusions upfront, and visualizes the 48-hour claim liquidity track.
4. **Zero-Pressure AI Coach** — Answers skeptical questions ("Term vs investing?", "I'm single at 23—do I need this?") using the user's live simulator numbers.
5. **Google-Authenticated Protection Vault** — Saves custom plans, Trusted Circle nominees, and daily wellness check-ins to `data/vault.json`.

## Running Locally in VS Code
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

## Enabling Live Google OAuth 2.0
The app works out-of-the-box with a local Google Preview session so you can test the Protection Vault immediately. To enable live Google OAuth 2.0:
1. Go to [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials).
2. Create an **OAuth 2.0 Client ID** (Web application).
3. Add Authorized Redirect URI: `http://localhost:3000/api/auth/callback/google`.
4. Paste your credentials into `.env.local`:
   ```env
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your-random-secret
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   ```
5. Restart `npm run dev` and click **Sign in with Google**.
