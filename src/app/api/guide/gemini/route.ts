import { NextResponse } from "next/server";
import {
  generateGeminiAudio,
  generateGeminiText,
  isGeminiConfigured,
} from "@/lib/gemini";
import {
  calculateProtection,
  formatMoney,
  type CurrencyCode,
} from "@/lib/insuranceData";
import {
  buildMultilingualGuide,
  GUIDE_LANGUAGES,
  type GuideLanguageCode,
} from "@/lib/multilingualGuide";
import { sanitizeShortText } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    geminiConfigured: isGeminiConfigured(),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action?: "explain" | "tts";
      languageCode?: GuideLanguageCode;
      question?: string;
      text?: string;
      context?: {
        currency?: CurrencyCode;
        age?: number;
        monthlyIncome?: number;
        dependentsSupport?: number;
        totalDebt?: number;
        enabledRiders?: string[];
        protectionCredits?: number;
      };
    };

    const langObj =
      GUIDE_LANGUAGES.find((l) => l.code === body.languageCode) ??
      GUIDE_LANGUAGES[0];

    if (body.action === "tts") {
      const text = sanitizeShortText(body.text || "", 2400);
      if (!text) {
        return NextResponse.json(
          { error: "Text is required for speech." },
          { status: 400 }
        );
      }

      const audio = await generateGeminiAudio({
        text,
        languageLabel: langObj.label,
      });

      if (audio) {
        return NextResponse.json({
          source: "gemini",
          model: audio.model,
          audioBase64: audio.audioBase64,
          mimeType: audio.mimeType,
        });
      }

      return NextResponse.json({
        source: "browser-fallback",
        audioBase64: null,
        geminiConfigured: isGeminiConfigured(),
      });
    }

    if (body.action === "explain") {
      const currency: CurrencyCode =
        body.context?.currency === "INR" ? "INR" : "USD";
      const age = body.context?.age ?? 25;
      const monthlyIncome = body.context?.monthlyIncome ?? 4200;
      const dependentsSupport = body.context?.dependentsSupport ?? 400;
      const totalDebt = body.context?.totalDebt ?? 18000;
      const enabledRiders = body.context?.enabledRiders ?? ["income-pause"];
      const protectionCredits = body.context?.protectionCredits ?? 40;

      const calc = calculateProtection({
        currency,
        age,
        monthlyIncome,
        dependentsSupport,
        totalDebt,
        enabledRiders,
        protectionCredits,
      });

      const userQuestion = sanitizeShortText(
        body.question ||
          "Explain why I should separate lean life protection from investing and lock my rate now.",
        300
      );

      const prompt = `User profile:
- Age: ${age}
- Monthly income: ${formatMoney(monthlyIncome, currency)}
- Family/parent support: ${formatMoney(dependentsSupport, currency)}/month
- Debt/loans: ${formatMoney(totalDebt, currency)}
- Recommended KoraLife shield: ${formatMoney(calc.recommendedCover, currency)}
- Monthly cost now: ${formatMoney(calc.finalMonthlyTotal, currency)}/month (${calc.coffeeEquivalent})
- Cost if waiting 10 years: ${formatMoney(calc.rateLock10YrCost, currency)}/month (~${calc.lifetimeSavingsPercent}% savings if locked now)
- Honest need verdict: ${calc.honestNeedVerdict.level} (${calc.honestNeedVerdict.headline})

User question: "${userQuestion}"

Respond in ${langObj.nativeLabel} (${langObj.label}). Be warm, honest, convincing, and crystal clear in 3-5 short sentences. Explain why pure term protection + separate investing (index funds / SIPs) beats expensive money-back policies, and highlight Living Benefits (Income Pause Shield & 48-hr claims). Do not use markdown asterisks.`;

      const geminiReply = await generateGeminiText({
        prompt,
        systemInstruction:
          "You are KoraLife's friendly, trustworthy multilingual financial protection guide for Gen Z and young adults. Speak clearly, honestly, and persuasively in the user's chosen language without hard-selling.",
      });

      if (geminiReply) {
        return NextResponse.json({
          source: "gemini",
          language: langObj.code,
          answer: geminiReply,
          spokenFallback: geminiReply,
        });
      }

      // Deterministic multilingual fallback when GEMINI_API_KEY is not configured yet
      const localized = buildMultilingualGuide({
        lang: langObj.code,
        currency,
        age,
        monthlyIncome,
        dependentsSupport,
        totalDebt,
        calculation: calc,
      });

      const summary = localized.sections
        .map((s) => `${s.title}: ${s.explanation}`)
        .join("\n\n");
      const fallbackVoice = localized.sections
        .map((s) => s.spokenFallback)
        .join(" ");

      return NextResponse.json({
        source: "built-in",
        language: langObj.code,
        answer: summary,
        spokenFallback: fallbackVoice,
      });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: "Unable to process Gemini guide request." },
      { status: 500 }
    );
  }
}
