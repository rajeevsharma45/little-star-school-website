
import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { getSupabaseAdmin } from "../../../../lib/supabase/admin";

export const runtime = "nodejs";

const COOKIE_NAME = "lsps_admission_upload";
const SESSION_MINUTES = 30;

export async function POST() {
  try {
    const supabase = getSupabaseAdmin();

    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const expiresAt = new Date(
      Date.now() + SESSION_MINUTES * 60 * 1000
    ).toISOString();

    const { data, error } = await supabase
      .from("admission_upload_sessions")
      .insert({
        token_hash: tokenHash,
        uploaded_documents: {},
        expires_at: expiresAt,
      })
      .select("id")
      .single();

    if (error || !data) {
      console.error("Upload session creation failed:", error?.message);
      return NextResponse.json(
        { error: "Unable to start document upload." },
        { status: 500 }
      );
    }

    const response = NextResponse.json({
      success: true,
      expiresInMinutes: SESSION_MINUTES,
    });

    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/api/admissions",
      maxAge: SESSION_MINUTES * 60,
    });

    return response;
  } catch (error) {
    console.error("Upload session error:", error);

    return NextResponse.json(
      { error: "Unable to start document upload." },
      { status: 500 }
    );
  }
}
