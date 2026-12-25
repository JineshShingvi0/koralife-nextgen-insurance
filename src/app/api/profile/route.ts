import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getUserAccountByEmail } from "@/lib/db";
import { sanitizeShortText } from "@/lib/security";
import { getUserProfile, saveUserProfile } from "@/lib/store";
import type { Nominee, UserProtectionProfile } from "@/lib/insuranceData";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await getUserProfile({
    email: session.user.email,
    name: session.user.name || "Member",
    image: session.user.image || undefined,
  });
  const account = getUserAccountByEmail(session.user.email);

  return NextResponse.json({ profile, account });
}

export async function PUT(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const account = getUserAccountByEmail(session.user.email);
  if (
    account &&
    account.ageVerified &&
    account.isMinor &&
    account.parentConsentStatus !== "approved"
  ) {
    return NextResponse.json(
      {
        error:
          "Parental consent is required for users under 18 before saving your protection plan.",
      },
      { status: 403 }
    );
  }

  const body = (await request.json()) as Partial<UserProtectionProfile>;

  const allowedUpdates: Partial<UserProtectionProfile> = {};
  if (body.currency === "USD" || body.currency === "INR") {
    allowedUpdates.currency = body.currency;
  }
  if (typeof body.age === "number" && body.age >= 13 && body.age <= 65) {
    allowedUpdates.age = Math.round(body.age);
  }
  if (typeof body.monthlyIncome === "number" && body.monthlyIncome >= 0) {
    allowedUpdates.monthlyIncome = Math.round(body.monthlyIncome);
  }
  if (
    typeof body.dependentsSupport === "number" &&
    body.dependentsSupport >= 0
  ) {
    allowedUpdates.dependentsSupport = Math.round(body.dependentsSupport);
  }
  if (typeof body.totalDebt === "number" && body.totalDebt >= 0) {
    allowedUpdates.totalDebt = Math.round(body.totalDebt);
  }
  if (Array.isArray(body.enabledRiders)) {
    const validRiderIds = new Set([
      "income-pause",
      "parent-care",
      "loan-eraser",
      "milestone-boost",
    ]);
    allowedUpdates.enabledRiders = body.enabledRiders.filter(
      (id): id is string => typeof id === "string" && validRiderIds.has(id)
    );
  }
  if (Array.isArray(body.nominees)) {
    allowedUpdates.nominees = body.nominees.slice(0, 5).map((nom, idx): Nominee => ({
      id: sanitizeShortText(String(nom?.id || `nom-${idx}`), 40),
      name: sanitizeShortText(String(nom?.name || "Family Member"), 60),
      relation: sanitizeShortText(String(nom?.relation || "Parent"), 30),
      sharePercent:
        typeof nom?.sharePercent === "number"
          ? Math.max(1, Math.min(100, Math.round(nom.sharePercent)))
          : 100,
      contactHint: sanitizeShortText(
        String(nom?.contactHint || "Digital Vault link ready"),
        80
      ),
    }));
  }
  if (
    typeof body.wellnessStreakDays === "number" &&
    body.wellnessStreakDays >= 0
  ) {
    allowedUpdates.wellnessStreakDays = Math.round(body.wellnessStreakDays);
  }
  if (
    typeof body.protectionCredits === "number" &&
    body.protectionCredits >= 0
  ) {
    allowedUpdates.protectionCredits = Math.round(body.protectionCredits);
  }
  if (
    body.lastCheckInDate === null ||
    (typeof body.lastCheckInDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(body.lastCheckInDate))
  ) {
    allowedUpdates.lastCheckInDate = body.lastCheckInDate;
  }

  const profile = await saveUserProfile(session.user.email, allowedUpdates);
  return NextResponse.json({ profile, account });
}
