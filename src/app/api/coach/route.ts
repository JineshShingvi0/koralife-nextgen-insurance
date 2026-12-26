import { NextResponse } from "next/server";
import { generateGeminiText, isGeminiConfigured } from "@/lib/gemini";
import {
  calculateProtection,
  formatMoney,
  type CurrencyCode,
} from "@/lib/insuranceData";

interface CoachRequest {
  question: string;
  context?: {
    currency?: CurrencyCode;
    age?: number;
    monthlyIncome?: number;
    dependentsSupport?: number;
    totalDebt?: number;
    enabledRiders?: string[];
    protectionCredits?: number;
  };
}

function buildCoachReply(
  question: string,
  context: CoachRequest["context"]
): {
  answer: string;
  takeaways: string[];
  recommendedAction: string;
  poweredBy: "gemini" | "kora-engine";
} {
  const q = question.toLowerCase();
  const currency: CurrencyCode = context?.currency === "INR" ? "INR" : "USD";
  const age = context?.age ?? 25;
  const monthlyIncome = context?.monthlyIncome ?? 4200;
  const dependentsSupport = context?.dependentsSupport ?? 400;
  const totalDebt = context?.totalDebt ?? 18000;
  const enabledRiders = context?.enabledRiders ?? ["income-pause"];
  const protectionCredits = context?.protectionCredits ?? 40;

  const calc = calculateProtection({
    currency,
    age,
    monthlyIncome,
    dependentsSupport,
    totalDebt,
    enabledRiders,
    protectionCredits,
  });

  if (
    q.includes("single") ||
    q.includes("23") ||
    q.includes("need") ||
    q.includes("young")
  ) {
    return {
      poweredBy: "kora-engine",
      answer: `Honest answer: Based on your numbers (Age ${age}, ${formatMoney(totalDebt, currency)} debt, ${formatMoney(dependentsSupport, currency)}/mo family support), your status is "${calc.honestNeedVerdict.level}". ${calc.honestNeedVerdict.reason}`,
      takeaways: [
        `Locking a base rate at age ${age} costs ~${formatMoney(calc.baseMonthlyPremium, currency)}/mo vs ~${formatMoney(calc.rateLock10YrCost, currency)}/mo if you wait 10 years (${calc.lifetimeSavingsPercent}% savings).`,
        "If nobody relies on your income yet, prioritize Income Pause Shield (protects YOUR rent) over huge death cover.",
        "If you have zero debt and zero dependents, building a 3-month cash buffer comes first.",
      ],
      recommendedAction:
        "Adjust the 'Parents/Family Support' and 'Loans' sliders in the Simulator to see your exact threshold.",
    };
  }

  if (
    q.includes("waste") ||
    q.includes("return") ||
    q.includes("invest") ||
    q.includes("mutual") ||
    q.includes("ulip") ||
    q.includes("endowment")
  ) {
    return {
      poweredBy: "kora-engine",
      answer:
        "Think of pure term protection like car airbags or cloud backups—you don't want a 'return' on your seatbelt; you buy it cheap so your actual investments never get wiped out. Bundled 'money-back' insurance policies charge 8–10x more and trap your cash in ~4–5% returns.",
      takeaways: [
        `Your pure protection plan is ${formatMoney(calc.finalMonthlyTotal, currency)}/mo (${calc.coffeeEquivalent}) for ${formatMoney(calc.recommendedCover, currency)} cover.`,
        "Keep insurance and investing 100% separate: buy lean protection + put the leftover cash into index funds or your own goals.",
        "With Kora's Living Benefits (Income Pause + Parent Care + Wellness Credits), you also get real utility while alive.",
      ],
      recommendedAction:
        "Open 'Plain English' and inspect 'Term Life vs. Money-Back Endowment Plans' for the breakdown.",
    };
  }

  if (
    q.includes("freelance") ||
    q.includes("gig") ||
    q.includes("creator") ||
    q.includes("sick") ||
    q.includes("alive")
  ) {
    return {
      poweredBy: "kora-engine",
      answer:
        "Traditional life insurance only pays when you're gone—which feels completely irrelevant when you're 25 and hustling. Kora flips that with 'Income Pause Shield': if an injury, surgery, or severe burnout sidelines your freelance/salaried work, it replaces up to 75% of your monthly take-home directly in your bank account.",
      takeaways: [
        "Works for creators, freelancers, and salaried folks alike (uses 6-month average bank deposits or paystubs).",
        "Accelerated Terminal Payout also unlocks cash immediately if a serious terminal diagnosis ever occurs.",
        "Wellness check-ins earn Protection Credits that lower your monthly bill.",
      ],
      recommendedAction:
        "Toggle 'Income Pause Shield' in Living Benefits to see how little it adds to your monthly plan.",
    };
  }

  if (
    q.includes("claim") ||
    q.includes("trust") ||
    q.includes("scam") ||
    q.includes("reject") ||
    q.includes("deny")
  ) {
    return {
      poweredBy: "kora-engine",
      answer:
        "Most young people distrust insurance because insurers hide behind vague clauses and deny claims over forgotten health details. 90%+ of claim disputes happen because an agent rushed a form and left out smoking, past hospital visits, or family history.",
      takeaways: [
        "After the 2–3 year Contestability Window, insurers legally CANNOT challenge a truthful policy.",
        "Kora's Zero-Surprise Pre-Check verifies every health disclosure BEFORE you pay a cent.",
        "Digital Nominee Vault gives your trusted circle a 1-tap claim checklist with a 48-hour emergency liquidity track.",
      ],
      recommendedAction:
        "Check 'Plain English' to see the 48-hour claim timeline and real rejection reasons.",
    };
  }

  return {
    poweredBy: "kora-engine",
    answer: `For your current profile (Age ${age}, ${formatMoney(monthlyIncome, currency)}/mo income), a tailored living-protection plan gives ${formatMoney(calc.recommendedCover, currency)} in total shield for ${formatMoney(calc.finalMonthlyTotal, currency)}/mo (${calc.coffeeEquivalent}).`,
    takeaways: [
      `Status: ${calc.honestNeedVerdict.level} — ${calc.honestNeedVerdict.headline}`,
      `Youth Rate-Lock advantage saves ~${calc.lifetimeSavingsPercent}% compared to starting at age ${age + 10}.`,
      "You can ask me about 'single in my 20s', 'term vs investing', 'freelancer income protection', or 'why claims get rejected'.",
    ],
    recommendedAction:
      "Sign in with Google to save your custom riders and add your Trusted Circle nominee.",
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CoachRequest;
    if (!body.question || typeof body.question !== "string") {
      return NextResponse.json(
        { error: "Question is required" },
        { status: 400 }
      );
    }

    if (isGeminiConfigured()) {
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

      const geminiText = await generateGeminiText({
        systemInstruction:
          "You are KoraLife's zero-pressure financial protection coach for young adults. Answer honestly (even telling them to wait if they have 0 debt & 0 dependents), concisely, and in plain English.",
        prompt: `User context: Age ${age}, Monthly Income ${formatMoney(monthlyIncome, currency)}, Family Support ${formatMoney(dependentsSupport, currency)}/mo, Debt ${formatMoney(totalDebt, currency)}, Recommended Shield ${formatMoney(calc.recommendedCover, currency)} at ${formatMoney(calc.finalMonthlyTotal, currency)}/mo (${calc.coffeeEquivalent}), Verdict: ${calc.honestNeedVerdict.level}.
Question: "${body.question}"
Reply in 3-4 concise sentences with practical numbers from their profile.`,
      });

      if (geminiText) {
        return NextResponse.json({
          poweredBy: "gemini",
          answer: geminiText,
          takeaways: [
            `Verdict: ${calc.honestNeedVerdict.level} • ${formatMoney(calc.finalMonthlyTotal, currency)}/mo`,
            `Youth Rate-Lock saves ~${calc.lifetimeSavingsPercent}% vs starting at age ${age + 10}`,
          ],
          recommendedAction:
            "Try the 8-Language Voice Guide or save your plan in Google Vault.",
        });
      }
    }

    const reply = buildCoachReply(body.question, body.context);
    return NextResponse.json(reply);
  } catch {
    return NextResponse.json(
      { error: "Unable to process question" },
      { status: 500 }
    );
  }
}
