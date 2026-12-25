import { NextResponse } from "next/server";
import { isGoogleOAuthConfigured } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl =
    process.env.NEXTAUTH_URL?.trim() ||
    process.env.RENDER_EXTERNAL_URL?.trim() ||
    "http://localhost:3000";

  return NextResponse.json({
    googleConfigured: isGoogleOAuthConfigured(),
    callbackUrl: `${baseUrl.replace(/\/$/, "")}/api/auth/callback/google`,
  });
}
