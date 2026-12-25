import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getUserProfile, saveUserProfile } from "@/lib/store";
import type { UserProtectionProfile } from "@/lib/insuranceData";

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

  return NextResponse.json({ profile });
}

export async function PUT(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as Partial<UserProtectionProfile>;

  const allowedUpdates: Partial<UserProtectionProfile> = {};
  if (body.currency === "USD" || body.currency === "INR") {
    allowedUpdates.currency = body.currency;
  }
  if (typeof body.age === "number" && body.age >= 18 && body.age <= 65) {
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
    allowedUpdates.enabledRiders = body.enabledRiders.filter(
      (id): id is string => typeof id === "string"
    );
  }
  if (Array.isArray(body.nominees)) {
    allowedUpdates.nominees = body.nominees.slice(0, 5);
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
    typeof body.lastCheckInDate === "string"
  ) {
    allowedUpdates.lastCheckInDate = body.lastCheckInDate;
  }

  const profile = await saveUserProfile(session.user.email, allowedUpdates);
  return NextResponse.json({ profile });
}
