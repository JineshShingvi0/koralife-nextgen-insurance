export type CurrencyCode = "USD" | "INR";

export interface LivingRider {
  id: "income-pause" | "parent-care" | "loan-eraser" | "milestone-boost";
  name: string;
  tagline: string;
  livingBenefit: string;
  monthlyCostUSD: number;
  monthlyCostINR: number;
  badge: string;
  whatItCovers: string[];
  honestExclusion: string;
}

export interface PolicyClause {
  id: string;
  title: string;
  category: "Clarity" | "Payouts" | "Exclusions" | "Myth-Buster";
  jargonText: string;
  humanTranslation: string;
  covered: string[];
  notCovered: string[];
  trustTip: string;
}

export interface Nominee {
  id: string;
  name: string;
  relation: string;
  sharePercent: number;
  contactHint: string;
}

export interface UserProtectionProfile {
  email: string;
  name: string;
  image?: string;
  currency: CurrencyCode;
  age: number;
  monthlyIncome: number;
  dependentsSupport: number;
  totalDebt: number;
  enabledRiders: string[];
  nominees: Nominee[];
  wellnessStreakDays: number;
  protectionCredits: number;
  lastCheckInDate: string | null;
  updatedAt: string;
}

export const LIVING_RIDERS: LivingRider[] = [
  {
    id: "income-pause",
    name: "Income Pause Shield",
    tagline: "Pays your rent & EMIs if you can't work for 1–6 months",
    livingBenefit: "Used while alive — covers severe injury, burnout hospitalization, or recovery",
    monthlyCostUSD: 4,
    monthlyCostINR: 180,
    badge: "Most Popular for Freelancers",
    whatItCovers: [
      "Up to 75% of monthly take-home pay during medically certified recovery",
      "Works for gig, creator, freelance, and salaried income",
      "Direct payout to your bank account — spend on rent, food, or EMIs",
    ],
    honestExclusion: "Requires 14-day waiting period after diagnosis; does not cover voluntary career breaks.",
  },
  {
    id: "parent-care",
    name: "Parent Care Safety Net",
    tagline: "Instant cash buffer if a dependent parent faces critical illness",
    livingBenefit: "Protects your savings from sudden family medical bills",
    monthlyCostUSD: 5,
    monthlyCostINR: 240,
    badge: "Gen-Z Favorite",
    whatItCovers: [
      "Lump-sum emergency payout for 15 major critical conditions",
      "Covers second-opinion telehealth & recovery care coordination",
      "Zero impact on your main life cover payout",
    ],
    honestExclusion: "Pre-existing conditions diagnosed before signup have a 24-month transparency window.",
  },
  {
    id: "loan-eraser",
    name: "Co-Signer & Loan Eraser",
    tagline: "Ring-fences student, car, or family loans so nobody inherits debt",
    livingBenefit: "Automatically shrinks cost as you pay down your loans",
    monthlyCostUSD: 3,
    monthlyCostINR: 120,
    badge: "Smart Debt Guard",
    whatItCovers: [
      "Pays off verified education, auto, or personal loans directly",
      "Protects parent or partner co-signers from credit damage",
      "Unlocks automatic premium drop when you upload loan payoff proof",
    ],
    honestExclusion: "Covers documented institutional loans; informal peer IOUs are excluded.",
  },
  {
    id: "milestone-boost",
    name: "Life-Event Auto-Boost",
    tagline: "Upgrade cover at marriage, mortgage, or birth with 0 medical tests",
    livingBenefit: "Locks in your age-20s health rating even as life grows",
    monthlyCostUSD: 2,
    monthlyCostINR: 90,
    badge: "Future-Proof",
    whatItCovers: [
      "Increase total cover by +25% within 90 days of a major milestone",
      "No new blood work, doctor visits, or re-underwriting",
      "Instant digital endorsement inside your Protection Vault",
    ],
    honestExclusion: "Can be triggered up to 3 life milestones before age 45.",
  },
];

export const POLICY_CLAUSES: PolicyClause[] = [
  {
    id: "term-vs-ulip",
    title: "Term Life vs. 'Money-Back' Endowment Plans",
    category: "Myth-Buster",
    jargonText:
      "Participating Non-Linked Endowment Assurance with Guaranteed Additions and Maturity Benefit subject to Survival.",
    humanTranslation:
      "You pay 8–10x more every month so the insurer invests a slice in low-return bonds and hands back your own money in 25 years. Pure Term + your own index fund almost always beats it.",
    covered: [
      "Pure Term focuses 100% of your rupee/dollar on massive protection at tiny cost",
      "Kora lets you invest the huge monthly savings wherever you want (SIPs, ETFs, crypto, business)",
    ],
    notCovered: [
      "Pure Term does NOT pay a maturity lump sum if you outlive the term — and that's why it costs like a coffee subscription instead of a car payment",
    ],
    trustTip: "Never mix insurance and investing unless you fully understand the net IRR (~4–5%).",
  },
  {
    id: "contestability",
    title: "The 2-Year Honesty Window (Contestability)",
    category: "Clarity",
    jargonText:
      "No policy of life insurance shall be called in question on any ground whatsoever after the expiry of two/three years from the date of issuance.",
    humanTranslation:
      "If you tell the truth at signup, your claim is guaranteed. After 2–3 years of active payments, the insurer legally CANNOT dig up old technicalities to deny your family's payout.",
    covered: [
      "Full payout if you answered health & smoking questions honestly at signup",
      "Even accidental or sudden illness deaths in Month 2 are covered",
    ],
    notCovered: [
      "Intentional fraud (e.g., hiding a diagnosed stage-4 condition or daily smoking on day 1)",
    ],
    trustTip: "Always disclose vaping, smoking, or past surgeries upfront — it costs pennies more and makes your policy bulletproof.",
  },
  {
    id: "accelerated-living",
    title: "Living Benefit: Accelerated Terminal Payout",
    category: "Payouts",
    jargonText:
      "Advancement of Sum Assured upon certified diagnosis of Terminal Illness with life expectancy below twelve months.",
    humanTranslation:
      "Life insurance isn't only for after you're gone. If you ever face a terminal diagnosis, you get up to 50–100% of the payout right away while you're alive to fund treatment, debt payoff, or bucket-list time.",
    covered: [
      "Direct cash payout to you — zero restrictions on how you spend it",
      "No extra fee to activate on Kora base policies",
    ],
    notCovered: [
      "Minor acute infections or conditions with full expected recovery (those use Income Pause Shield instead)",
    ],
    trustTip: "Ask for 'Accelerated Benefit' in any policy you ever buy — it turns death cover into living dignity.",
  },
  {
    id: "waiting-vs-survival",
    title: "Waiting Period vs. Survival Period",
    category: "Exclusions",
    jargonText:
      "Initial Waiting Period of 90 days from Risk Commencement Date and Survival Period of 14 days post-diagnosis for Critical Illness Benefit.",
    humanTranslation:
      "To stop people from buying a policy in the ambulance, health riders have a 90-day warm-up period (accidents are covered on Day 1!). For critical illness lump sums, you must survive 14 days after diagnosis so it uses the living-benefit track instead of the main life payout.",
    covered: [
      "Accidental injury & accidental death are covered from Day 1, Minute 1",
      "All illnesses covered seamlessly after Day 90",
    ],
    notCovered: [
      "Non-accidental critical illness claims filed in the first 90 days",
    ],
    trustTip: "Accidents never have a waiting period. Only non-accidental illness riders do.",
  },
];

export function formatMoney(amount: number, currency: CurrencyCode): string {
  if (currency === "INR") {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export interface ProtectionCalculation {
  recommendedCover: number;
  baseMonthlyPremium: number;
  ridersMonthlyTotal: number;
  creditDiscount: number;
  finalMonthlyTotal: number;
  coffeeEquivalent: string;
  rateLock10YrCost: number;
  lifetimeSavingsPercent: number;
  honestNeedVerdict: {
    level: "Essential Now" | "Smart Lock-In" | "Optional / Wait";
    headline: string;
    reason: string;
  };
  breakdown: {
    debtShield: number;
    parentBuffer: number;
    incomeBridge: number;
  };
}

export function calculateProtection(params: {
  currency: CurrencyCode;
  age: number;
  monthlyIncome: number;
  dependentsSupport: number;
  totalDebt: number;
  enabledRiders: string[];
  protectionCredits: number;
}): ProtectionCalculation {
  const {
    currency,
    age,
    monthlyIncome,
    dependentsSupport,
    totalDebt,
    enabledRiders,
    protectionCredits,
  } = params;

  const minCover = currency === "INR" ? 2500000 : 150000;
  const debtShield = Math.max(0, totalDebt);
  const parentBuffer = Math.max(0, dependentsSupport * 60); // 5 years of support
  const incomeBridge = Math.max(0, monthlyIncome * 60); // 5 years income cushion

  const rawRecommended = debtShield + parentBuffer + incomeBridge;
  const recommendedCover = Math.max(minCover, Math.round(rawRecommended / (currency === "INR" ? 500000 : 25000)) * (currency === "INR" ? 500000 : 25000));

  // Age-based pricing curve: locking in young is dramatically cheaper
  const ageFactor = Math.max(0.75, 1 + (age - 22) * 0.055);
  const coverUnits = currency === "INR" ? recommendedCover / 2500000 : recommendedCover / 100000;
  const unitBase = currency === "INR" ? 195 : 5.5;
  const baseMonthlyPremium = Math.max(
    currency === "INR" ? 299 : 7,
    Math.round(unitBase * coverUnits * ageFactor)
  );

  const agePlus10Factor = Math.max(0.75, 1 + (age + 10 - 22) * 0.055);
  const rateLock10YrCost = Math.round(unitBase * coverUnits * agePlus10Factor * 1.18);
  const lifetimeSavingsPercent = Math.min(
    52,
    Math.max(24, Math.round(((rateLock10YrCost - baseMonthlyPremium) / rateLock10YrCost) * 100))
  );

  const ridersMonthlyTotal = LIVING_RIDERS.reduce((sum, rider) => {
    if (!enabledRiders.includes(rider.id)) return sum;
    return sum + (currency === "INR" ? rider.monthlyCostINR : rider.monthlyCostUSD);
  }, 0);

  const maxDiscount = Math.round((baseMonthlyPremium + ridersMonthlyTotal) * 0.25);
  const creditValue = currency === "INR" ? protectionCredits * 2 : Math.round(protectionCredits * 0.05);
  const creditDiscount = Math.min(maxDiscount, creditValue);
  const finalMonthlyTotal = Math.max(
    currency === "INR" ? 199 : 5,
    baseMonthlyPremium + ridersMonthlyTotal - creditDiscount
  );

  const coffeePrice = currency === "INR" ? 250 : 5;
  const coffees = (finalMonthlyTotal / coffeePrice).toFixed(1);
  const coffeeEquivalent = `${coffees} coffees/month`;

  let honestNeedVerdict: ProtectionCalculation["honestNeedVerdict"];
  if (dependentsSupport > 0 || totalDebt > (currency === "INR" ? 200000 : 5000)) {
    honestNeedVerdict = {
      level: "Essential Now",
      headline: "You have real people or loans relying on your paycheck.",
      reason:
        "If your income stopped tomorrow, your family or co-signers would absorb your debt or lose support. A lean term base + living rider protects them immediately.",
    };
  } else if (monthlyIncome > 0 && age <= 30) {
    honestNeedVerdict = {
      level: "Smart Lock-In",
      headline: "Nobody depends on you yet — lock your 20s health rate + Income Shield.",
      reason:
        "You don't need a massive death benefit today. Focus on Income Pause Shield (protects YOUR rent/lifestyle) and a low-cost rate lock before age 30.",
    };
  } else {
    honestNeedVerdict = {
      level: "Optional / Wait",
      headline: "Brutally honest: You may not need full life insurance yet.",
      reason:
        "With zero dependents and zero debt, build a 3-month emergency fund first. Only add Income Pause Shield if your freelance/salary covers your own rent.",
    };
  }

  return {
    recommendedCover,
    baseMonthlyPremium,
    ridersMonthlyTotal,
    creditDiscount,
    finalMonthlyTotal,
    coffeeEquivalent,
    rateLock10YrCost,
    lifetimeSavingsPercent,
    honestNeedVerdict,
    breakdown: {
      debtShield,
      parentBuffer,
      incomeBridge,
    },
  };
}

export function analyzeCustomClause(input: string): {
  detectedTerms: string[];
  plainSummary: string;
  watchOut: string;
} {
  const lower = input.toLowerCase();
  const glossary: { keyword: string; term: string; meaning: string }[] = [
    {
      keyword: "sum assured",
      term: "Sum Assured",
      meaning: "The guaranteed payout amount your people receive.",
    },
    {
      keyword: "waiting period",
      term: "Waiting Period",
      meaning: "Initial warm-up days (usually 30–90) before illness claims apply; accidents are still Day 1.",
    },
    {
      keyword: "exclusion",
      term: "Exclusions",
      meaning: "Specific situations where the policy won't pay — always read these first.",
    },
    {
      keyword: "rider",
      term: "Rider",
      meaning: "An optional modular add-on (like critical illness or disability income).",
    },
    {
      keyword: "maturity",
      term: "Maturity Benefit",
      meaning: "Cash paid back at policy end — usually means you are paying 5–10x more for an investment wrapper.",
    },
    {
      keyword: "underwriting",
      term: "Underwriting",
      meaning: "How the insurer checks your age/health to lock your monthly price.",
    },
    {
      keyword: "grace period",
      term: "Grace Period",
      meaning: "Extra 15–30 days to pay a missed bill without losing your coverage.",
    },
    {
      keyword: "nominee",
      term: "Nominee / Beneficiary",
      meaning: "The person(s) who receive the payout directly.",
    },
  ];

  const matches = glossary.filter((g) => lower.includes(g.keyword));
  if (matches.length === 0) {
    return {
      detectedTerms: ["General Policy Language"],
      plainSummary:
        "This clause sets terms for eligibility or payout timing. Look for three numbers: (1) waiting period days, (2) exact payout cap, and (3) whether pre-existing conditions are excluded.",
      watchOut:
        "If a clause promises 'guaranteed returns' alongside life cover, check whether it's an expensive endowment plan instead of pure term protection.",
    };
  }

  return {
    detectedTerms: matches.map((m) => m.term),
    plainSummary: matches.map((m) => `${m.term}: ${m.meaning}`).join(" • "),
    watchOut: matches.some((m) => m.keyword === "maturity")
      ? "Watch out: 'Maturity' means bundled savings — compare it against pure term + your own index fund!"
      : "Double-check exact day limits and disclosure rules so nothing delays your family's claim.",
  };
}
