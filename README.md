![KoraLife — Life Protection Built for Your 20s and 30s](./assets/banner.png)

# <img src="./assets/logokora.png" alt="KoraLife Logo" width="32" align="absmiddle" /> KoraLife — Living Protection for the Next Generation

> **Making today's young generation understand, trust, and actually value life insurance.**

KoraLife is a modern insurtech web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Google Authentication**. Instead of treating life insurance as a morbid, jargon-heavy, 40-year lock-in, KoraLife reframes protection around **real-life paycheck security, living benefits, radical transparency, and multilingual voice guidance**.

---

## The Problem Statement

Traditional life insurance fails Gen Z and young professionals for three reasons:
1. **Feels Distant:** "Death-only" framing feels irrelevant at age 22–30, even though loans, rent, and supporting parents are real responsibilities today.
2. **Feels Complex & Untrustworthy:** Fine print, confusing terms (*sum assured, riders, contestability, maturity*), and fear of claim rejections kill trust.
3. **Feels Low-Value:** Paying monthly for decades with zero utility while you are alive feels like wasted money compared to investing.

---

## How KoraLife Solves It

| Page / Route | Feature | What It Solves |
| :--- | :--- | :--- |
| **`/`** | **Overview & Snapshot** | Clean step-by-step entry point with instant `USD $` / `INR ₹` switching and live monthly cost preview. |
| **`/guide`** | **8-Language Voice Guide** | Explains and persuades in **English, हिन्दी, Hinglish, मराठी, தமிழ், বাংলা, Español, and Français** with built-in browser **Text-to-Speech narration** (`0.9x` / `1.0x` / `1.15x`). Shows why pure term protection + separate investing beats bundled money-back plans. |
| **`/simulator`** | **"Do I Need It?" Simulator** | 4 simple sliders (Age, Monthly Income, Family Support, Debt) + quick personas. Gives an **Honest Verdict** (even advising *"Optional / Wait"* when appropriate) and visualizes the **Youth Rate-Lock Advantage**. |
| **`/benefits`** | **Modular Living Benefits** | Spotify-style toggles for benefits usable *while alive*: **Income Pause Shield** (freelance/salaried recovery), **Parent Care Safety Net**, **Co-Signer & Loan Eraser**, and **Life-Event Auto-Boost**, each with honest exclusions upfront. |
| **`/translator`** | **Plain-English Translator** | Side-by-side *Lawyer-ese vs. Human-Speak* breakdowns, a live **Paste Any Policy Clause** decoder, a **48-hour claim liquidity track**, and transparent reasons claims get denied. |
| **`/coach`** | **Zero-Pressure AI Coach** | Interactive Q&A synced with your live simulator numbers to answer skeptical questions honestly. |
| **`/vault`** | **Google Protection Vault** | **Google OAuth** sign-in (with instant local Google Preview fallback) to save plans, track daily **Wellness Check-Ins** for premium credits, and manage **Trusted Circle Nominees** (100% split check). |

---

## Tech Stack

- **Framework:** Next.js 14 (App Router), React 18, TypeScript
- **Styling & Icons:** Tailwind CSS, Lucide React
- **Authentication:** NextAuth.js (`GoogleProvider` + local preview session fallback)
- **Voice Narration:** Browser Web Speech API (`window.speechSynthesis`)
- **Persistence:** Next.js API Routes + local JSON vault (`data/vault.json`)

---

## Getting Started Locally

### 1. Install dependencies & run
```bash
npm install
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### 2. Enable Live Google OAuth 2.0 (Optional)
KoraLife works out of the box with a local Google Preview session so anyone can test the Protection Vault immediately. To enable live Google Sign-In:

1. Go to [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials).
2. Create an **OAuth 2.0 Client ID** (Web application).
3. Add the Authorized Redirect URI:
   ```text
   http://localhost:3000/api/auth/callback/google
   ```
4. Copy `.env.example` to `.env.local` and fill in your keys:
   ```env
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=replace-with-a-random-secret
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   ```
5. Restart `npm run dev` and click **Sign in with Google**.

---

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts   # NextAuth Google OAuth handler
│   │   ├── auth/config/route.ts          # Checks if Google OAuth env keys are set
│   │   ├── coach/route.ts                # Personalized zero-pressure AI Coach API
│   │   └── profile/route.ts              # Authenticated GET/PUT vault persistence
│   ├── benefits/page.tsx                 # Modular Living Benefits page
│   ├── coach/page.tsx                    # AI Coach page
│   ├── guide/page.tsx                    # 8-Language Voice Guide page
│   ├── simulator/page.tsx                # Youth Gap & Rate-Lock Simulator page
│   ├── translator/page.tsx               # Plain-English Policy Translator page
│   ├── vault/page.tsx                    # Google-authenticated Protection Vault
│   ├── layout.tsx                        # App shell & providers
│   └── page.tsx                          # Overview landing page
├── components/                           # Modular UI components & Google modal
├── context/ProtectionContext.tsx         # Shared client state across all pages
└── lib/
    ├── auth.ts                           # NextAuth configuration
    ├── insuranceData.ts                  # Pricing math, riders, & clause decoder
    ├── multilingualGuide.ts              # 8-language personalized scripts & TTS locales
    └── store.ts                          # Local JSON vault persistence helper
```
