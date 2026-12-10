
import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getSupabaseAdmin } from "../../../../lib/supabase/admin";

export const runtime = "nodejs";

const BUCKET = "admission-documents";
const COOKIE_NAME = "lsps_admission_upload";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const DOCUMENT_RULES = {
  student_photo: ["image/jpeg", "image/png", "image/webp"],
  student_aadhaar: ["image/jpeg", "image/png", "application/pdf"],
  father_aadhaar: ["image/jpeg", "image/png", "application/pdf"],
  mother_aadhaar: ["image/jpeg", "image/png", "application/pdf"],
  student_alternative_id: [
    "image/jpeg",
    "image/png",
    "application/pdf",
  ],
};

const EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

function detectFileType(buffer) {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }

  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    )
  ) {
    return "image/png";
  }

  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }

  if (buffer.subarray(0, 5).toString("ascii") === "%PDF-") {
    return "application/pdf";
  }

  return null;
}

function getSafeFilename(name, extension) {
  const base = String(name || "document")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(0, 100);

  return `${base}.${extension}`;
}

export async function POST(request) {
  let uploadedPath = null;
  let supabase = null;

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token || !/^[a-f0-9]{64}$/.test(token)) {
      return NextResponse.json(
        { error: "Upload session expired. Please restart the form." },
        { status: 401 }
      );
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    supabase = getSupabaseAdmin();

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
      return NextResponse.json(
        { error: "Upload session is invalid or expired." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const documentType = formData.get("documentType");
    const file = formData.get("file");

    if (
      typeof documentType !== "string" ||
      !Object.hasOwn(DOCUMENT_RULES, documentType)
    ) {
      return NextResponse.json(
        { error: "Invalid document type." },
        { status: 400 }
      );
    }

    if (!(file instanceof File) || file.size <= 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Select a file no larger than 5 MB." },
        { status: 400 }
      );
    }

    // One upload per document type in each session.
    const existingDocuments = session.uploaded_documents || {};

    if (existingDocuments[documentType]) {
      return NextResponse.json(
        { error: "This document has already been uploaded. Restart the upload session to replace it." },
        { status: 409 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const actualMimeType = detectFileType(bytes);

    if (
      !actualMimeType ||
      !DOCUMENT_RULES[documentType].includes(actualMimeType) ||
      actualMimeType !== file.type
    ) {
      return NextResponse.json(
        { error: "File content does not match an allowed document format." },
        { status: 400 }
      );
    }

    const extension = EXTENSIONS[actualMimeType];
    const storagePath =
      `staging/${session.id}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, bytes, {
        contentType: actualMimeType,
        cacheControl: "0",
        upsert: false,
      });

    if (uploadError) {
      console.error("Private storage upload failed:", uploadError.message);

      return NextResponse.json(
        { error: "Document upload failed." },
        { status: 500 }
      );
    }

    uploadedPath = storagePath;

    const documentRecord = {
      path: storagePath,
      original_filename: getSafeFilename(file.name, extension),
      mime_type: actualMimeType,
      file_size: file.size,
    };

    const updatedDocuments = {
      ...existingDocuments,
      [documentType]: documentRecord,
    };

    const { data: updatedSession, error: updateError } = await supabase
      .from("admission_upload_sessions")
      .update({ uploaded_documents: updatedDocuments })
      .eq("id", session.id)
      .eq("token_hash", tokenHash)
      .is("consumed_at", null)
      .gt("expires_at", new Date().toISOString())
      .select("id")
      .maybeSingle();

    if (updateError || !updatedSession) {
      await supabase.storage.from(BUCKET).remove([storagePath]);

      return NextResponse.json(
        { error: "Could not attach the uploaded document to this session." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      documentType,
      fileName: documentRecord.original_filename,
    });
  } catch (error) {
    if (uploadedPath && supabase) {
      await supabase.storage
        .from(BUCKET)
        .remove([uploadedPath])
        .catch(() => {});
    }

    console.error("Document upload error:", error);

    return NextResponse.json(
      { error: "Unable to upload document." },
      { status: 500 }
    );
  }
}
