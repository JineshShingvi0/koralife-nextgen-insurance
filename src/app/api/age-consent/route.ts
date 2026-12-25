import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  getUserAccountByEmail,
  recordParentConsent,
  upsertOAuthUser,
  verifyUserAge,
} from "@/lib/db";
import { isValidEmail, sanitizeShortText } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let account = getUserAccountByEmail(session.user.email);
  if (!account) {
    account = upsertOAuthUser({
      email: session.user.email,
      name: session.user.name || "Member",
      image: session.user.image || undefined,
      authProvider: session.authProvider || "google",
    });
  }

  return NextResponse.json({ account });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Ensure user exists in SQLite before updating age/consent
    if (!getUserAccountByEmail(session.user.email)) {
      upsertOAuthUser({
        email: session.user.email,
        name: session.user.name || "Member",
        image: session.user.image || undefined,
        authProvider: session.authProvider || "google",
      });
    }

    const body = (await request.json()) as {
      action?: string;
      dateOfBirth?: string;
      parentName?: string;
      parentEmail?: string;
      parentPhone?: string;
      relationship?: string;
      agreed?: boolean;
      signatureText?: string;
    };

    if (body.action === "verify_age") {
      const dob = (body.dateOfBirth || "").trim();
      const account = verifyUserAge({
        email: session.user.email,
        dateOfBirth: dob,
      });
      return NextResponse.json({ account });
    }

    if (body.action === "submit_parent_consent") {
      const parentName = sanitizeShortText(body.parentName || "", 80);
      const parentEmail = (body.parentEmail || "").trim();
      const parentPhone = sanitizeShortText(body.parentPhone || "", 24);
      const signatureText = sanitizeShortText(body.signatureText || "", 80);
      const relationship = body.relationship;

      if (parentName.length < 2) {
        return NextResponse.json(
          { error: "Parent or guardian full name is required." },
          { status: 400 }
        );
      }
      if (!isValidEmail(parentEmail)) {
        return NextResponse.json(
          { error: "Please enter a valid parent/guardian email." },
          { status: 400 }
        );
      }
      if (parentPhone.replace(/\D/g, "").length < 7) {
        return NextResponse.json(
          { error: "Please enter a valid parent/guardian phone number." },
          { status: 400 }
        );
      }
      if (
        relationship !== "Mother" &&
        relationship !== "Father" &&
        relationship !== "Legal Guardian"
      ) {
        return NextResponse.json(
          { error: "Please select a valid guardian relationship." },
          { status: 400 }
        );
      }
      if (body.agreed !== true) {
        return NextResponse.json(
          { error: "Parent or guardian must accept the consent confirmation." },
          { status: 400 }
        );
      }
      if (signatureText.toLowerCase() !== parentName.toLowerCase()) {
        return NextResponse.json(
          {
            error:
              "Digital signature must match the parent/guardian full name.",
          },
          { status: 400 }
        );
      }

      const account = recordParentConsent({
        userEmail: session.user.email,
        parentName,
        parentEmail,
        parentPhone,
        relationship,
        signatureText,
      });
      return NextResponse.json({ account });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to verify age/consent.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
