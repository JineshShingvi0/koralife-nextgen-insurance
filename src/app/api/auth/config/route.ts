import { NextResponse } from "next/server";
import { isGoogleOAuthConfigured } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    googleConfigured: isGoogleOAuthConfigured(),
    callbackUrl: `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/auth/callback/google`,
  });
}
