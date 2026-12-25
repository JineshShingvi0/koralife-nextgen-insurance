import { NextResponse } from "next/server";
import { registerPasswordUser } from "@/lib/db";
import {
  computeAgeFromDob,
  isValidEmail,
  sanitizeShortText,
} from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      dateOfBirth?: string;
    };

    const name = sanitizeShortText(body.name || "", 80);
    const email = (body.email || "").trim();
    const password = body.password || "";
    const dateOfBirth = (body.dateOfBirth || "").trim();

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (typeof password !== "string" || password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }
    if (computeAgeFromDob(dateOfBirth) === null) {
      return NextResponse.json(
        { error: "Please enter a valid date of birth." },
        { status: 400 }
      );
    }

    const account = registerPasswordUser({
      name,
      email,
      password,
      dateOfBirth,
    });

    return NextResponse.json({ account }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to register account.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
