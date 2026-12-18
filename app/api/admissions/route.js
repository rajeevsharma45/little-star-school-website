
import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { cookies } from "next/headers";

import { getSupabaseAdmin } from "../../../lib/supabase/admin";
import { validateApplication } from "../../../lib/admissions/validation";
import { encryptAadhaar } from "../../../lib/admissions/encryption";
import { processAdmissionEmail } from "../../../lib/admissions/notifications";

export const runtime = "nodejs";

const COOKIE_NAME = "lsps_admission_upload";

const ALLOWED_DOCUMENTS = [
  "student_photo",
  "student_aadhaar",
  "father_aadhaar",
  "mother_aadhaar",
  "student_alternative_id",
];

function jsonError(message, status = 400, details = undefined) {
  return NextResponse.json(
    { success: false, error: message, ...(details ? { details } : {}) },
    { status }
  );
}

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validateOrigin(request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");

  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    .trim()
    .toLowerCase();

  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    .trim()
    .toLowerCase();

  if (!origin || !host) return false;

  try {
    const originUrl = new URL(origin);

    // GitHub Codespaces development proxy.
    const isCodespacesProxy =
      host.toLowerCase() === originUrl.host.toLowerCase() &&
      ["localhost:3000", "127.0.0.1:3000"].includes(host.toLowerCase()) &&
      forwardedHost?.endsWith(".app.github.dev") &&
      forwardedProto === "https" &&
      originUrl.protocol === "http:";

    if (isCodespacesProxy) return true;

    // Normal same-origin deployment or local development.
    if (
      originUrl.host.toLowerCase() === host.toLowerCase() &&
      (!forwardedHost || forwardedHost === host.toLowerCase()) &&
      (!forwardedProto ||
        forwardedProto === originUrl.protocol.replace(":", ""))
    ) {
      return true;
    }

    return false;
  } catch {
    return false;
  }
}

export async function POST(request) {
  try {
    if (!validateOrigin(request)) {
      return jsonError("Invalid request origin.", 403);
    }

    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonError("Invalid application data.");
    }

    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token || !/^[a-f0-9]{64}$/.test(token)) {
      return jsonError(
        "Your upload session has expired. Please restart your application.",
        401
      );
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const supabase = getSupabaseAdmin();

    const { data: session, error: sessionError } = await supabase
      .from("admission_upload_sessions")
      .select("id, uploaded_documents, expires_at, consumed_at")
      .eq("token_hash", tokenHash)
      .maybeSingle();

    if (
      sessionError ||
      !session ||
      session.consumed_at ||
      new Date(session.expires_at).getTime() <= Date.now()
    ) {
      return jsonError(
        "Your upload session is invalid or expired. Please restart.",
        401
      );
    }

    // Normalize application fields.
    const application = {
      student_name: clean(body.student_name),
      applying_class: clean(body.applying_class),
      gender: clean(body.gender),
      date_of_birth: clean(body.date_of_birth),
      blood_group: clean(body.blood_group),
      social_category: clean(body.social_category),
      religion: clean(body.religion),
      mother_tongue: clean(body.mother_tongue),

      father_name: clean(body.father_name),
      father_occupation: clean(body.father_occupation),
      father_mobile: clean(body.father_mobile),

      mother_name: clean(body.mother_name),
      mother_occupation: clean(body.mother_occupation),
      mother_mobile: clean(body.mother_mobile),

      email: clean(body.email),
      whatsapp_number: clean(body.whatsapp_number),
      residential_address: clean(body.residential_address),

      privacy_consent: body.privacy_consent === true,
      whatsapp_consent: body.whatsapp_consent === true,

      student_aadhaar: clean(body.student_aadhaar),
      father_aadhaar: clean(body.father_aadhaar),
      mother_aadhaar: clean(body.mother_aadhaar),
    };

    const validation = validateApplication(application);

    if (!validation.valid) {
      return jsonError(
        "Please correct the application details.",
        422,
        validation.errors
      );
    }

    // Documents come only from the server-controlled upload session.
    const uploaded = session.uploaded_documents || {};

    if (!uploaded.student_photo) {
      return jsonError("Please upload the student's photograph.");
    }

    for (const documentType of Object.keys(uploaded)) {
      if (!ALLOWED_DOCUMENTS.includes(documentType)) {
        return jsonError("The upload session contains an invalid document.");
      }

      const document = uploaded[documentType];

      if (
        !document ||
        typeof document.path !== "string" ||
        !document.path.startsWith(`staging/${session.id}/`) ||
        !document.original_filename ||
        !document.mime_type ||
        !Number.isInteger(document.file_size) ||
        document.file_size <= 0 ||
        document.file_size > 5 * 1024 * 1024
      ) {
        return jsonError("An uploaded document failed validation.");
      }
    }

    const studentIdentityType = application.student_aadhaar
      ? "aadhaar"
      : uploaded.student_alternative_id
        ? "alternative_document"
        : "not_provided";

    // Encrypt Aadhaar before database storage.
    const encryptedApplication = {
      applying_class: application.applying_class,
      student_name: application.student_name,
      gender: application.gender,
      date_of_birth: application.date_of_birth,
      blood_group: application.blood_group,
      social_category: application.social_category,
      religion: application.religion,
      mother_tongue: application.mother_tongue,

      father_name: application.father_name,
      father_occupation: application.father_occupation,
      father_mobile: application.father_mobile,

      mother_name: application.mother_name,
      mother_occupation: application.mother_occupation,
      mother_mobile: application.mother_mobile,

      email: application.email,
      whatsapp_number: application.whatsapp_number,
      residential_address: application.residential_address,
      whatsapp_consent: application.whatsapp_consent,

      student_aadhaar_encrypted: application.student_aadhaar
        ? encryptAadhaar(application.student_aadhaar)
        : null,

      father_aadhaar_encrypted: application.father_aadhaar
        ? encryptAadhaar(application.father_aadhaar)
        : null,

      mother_aadhaar_encrypted: application.mother_aadhaar
        ? encryptAadhaar(application.mother_aadhaar)
        : null,

      student_identity_type: studentIdentityType,
    };

    const documents = Object.entries(uploaded).map(
      ([documentType, document]) => ({
        document_type: documentType,
        storage_path: document.path,
        original_filename: document.original_filename,
        mime_type: document.mime_type,
        file_size: document.file_size,
      })
    );

    // Save application, documents and consume session transactionally.
    const { data, error } = await supabase.rpc(
      "submit_admission_application",
      {
        p_token_hash: tokenHash,
        p_application: encryptedApplication,
        p_documents: documents,
      }
    );

    if (error || !data || !data[0]?.application_id) {
      console.error(
        "Admission database submission failed:",
        error?.message || "No application returned"
      );

      return jsonError(
        "We could not submit your application. Your uploaded documents have been retained temporarily. Please try again.",
        500
      );
    }

    const result = data[0];

    // The application is now saved. Notifications must never undo it.
    let emailNotification = {
      status: "failed",
      error: "Email notification could not be processed.",
    };

    try {
            emailNotification = await processAdmissionEmail({
        supabase,
        applicationId: result.application_id,
        applicationNo: result.application_no,
        application,
        documents,
      });
    } catch (notificationError) {
      console.error(
        "Unexpected admission notification error:",
        notificationError.message
      );
    }

    // Clear the upload cookie after successful application submission.
    const response = NextResponse.json(
      {
        success: true,
        applicationId: result.application_id,
        applicationNo: result.application_no,
        message: "Your admission application has been submitted successfully.",
        notifications: {
          email: emailNotification.status,
        },
      },
      { status: 201 }
    );

    response.cookies.set(COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/api/admissions",
      maxAge: 0,
    });

    return response;
  } catch (error) {
    console.error("Admission submission error:", error.message);

    return jsonError(
      "An unexpected error occurred. Please try again.",
      500
    );
  }
}
