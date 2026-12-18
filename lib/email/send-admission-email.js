
import "server-only";

import { Resend } from "resend";

let resendClient;

function getResendClient() {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  if (!resendClient) {
    resendClient = new Resend(process.env.RESEND_API_KEY);
  }

  return resendClient;
}

function safeText(value) {
  if (value === null || value === undefined || value === "") {
    return "Not provided";
  }

  return String(value).replace(/[<>&]/g, (character) => {
    const entities = {
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
    };

    return entities[character];
  });
}

function safeAttachmentFilename(filename, fallback) {
  const safeName = String(filename || fallback)
    .replace(/[\/\\]/g, "_")
    .replace(/[\x00-\x1F\x7F]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(0, 120);

  return safeName || fallback;
}

async function buildDocumentAttachments(supabase, documents = []) {
  const allowedMimeTypes = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
  ]);

  const attachments = [];

  for (const document of documents) {
    if (
      !document.storage_path ||
      !allowedMimeTypes.has(document.mime_type)
    ) {
      throw new Error("An uploaded document has invalid metadata.");
    }

    const { data, error } = await supabase.storage
      .from("admission-documents")
      .download(document.storage_path);

    if (error || !data) {
      throw new Error(
        `Could not retrieve uploaded document: ${document.original_filename}`
      );
    }

    const buffer = Buffer.from(await data.arrayBuffer());

    if (
      buffer.length === 0 ||
      buffer.length > 5 * 1024 * 1024 ||
      buffer.length !== document.file_size
    ) {
      throw new Error(
        `Uploaded document failed size verification: ${document.original_filename}`
      );
    }

    attachments.push({
      filename: safeAttachmentFilename(
        document.original_filename,
        `${document.document_type}`
      ),
      content: buffer.toString("base64"),
      contentType: document.mime_type,
    });
  }

  return attachments;
}

export async function sendAdmissionEmail({
  supabase,
  applicationNo,
  application,
  receiptPdf,
  documents = [],
}) {
  if (
  !supabase ||
  !applicationNo ||
  !application ||
  !Buffer.isBuffer(receiptPdf) ||
  !Array.isArray(documents)
) {
    throw new Error("Application details and PDF receipt are required.");
  }

  const recipient =
    process.env.ADMISSIONS_EMAIL || "techrajeevsharma@gmail.com";

  const sender = process.env.EMAIL_FROM;

  if (!sender) {
    throw new Error("EMAIL_FROM is not configured.");
  }

  const resend = getResendClient();
  const documentAttachments = await buildDocumentAttachments(
  supabase,
  documents
);

const attachments = [
  {
    filename: `Admission-Receipt-${applicationNo}.pdf`,
    content: receiptPdf.toString("base64"),
    contentType: "application/pdf",
  },
  ...documentAttachments,
];

  const subject = `New Admission Application: ${applicationNo}`;

  const html = `
    <div style="font-family:Arial,sans-serif;color:#493A35;max-width:680px;margin:auto;">
      <div style="background:#F8F5EF;padding:24px;border-bottom:3px solid #C24D4A;">
        <h2 style="color:#7A3032;margin:0;">Little Star Public School</h2>
        <p style="margin:8px 0 0;">New Admission Application Received</p>
      </div>

      <div style="padding:24px;">
        <p>A new admission application has been submitted through the school website.</p>

        <h3 style="color:#7A3032;">Application Information</h3>
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="padding:8px;border-bottom:1px solid #ddd;"><b>Application Number</b></td><td style="padding:8px;border-bottom:1px solid #ddd;">${safeText(applicationNo)}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #ddd;"><b>Academic Session</b></td><td style="padding:8px;border-bottom:1px solid #ddd;">2027-28</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #ddd;"><b>Applying Class</b></td><td style="padding:8px;border-bottom:1px solid #ddd;">${safeText(application.applying_class)}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #ddd;"><b>Student Name</b></td><td style="padding:8px;border-bottom:1px solid #ddd;">${safeText(application.student_name)}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #ddd;"><b>Date of Birth</b></td><td style="padding:8px;border-bottom:1px solid #ddd;">${safeText(application.date_of_birth)}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #ddd;"><b>Gender</b></td><td style="padding:8px;border-bottom:1px solid #ddd;">${safeText(application.gender)}</td></tr>
        </table>

        <h3 style="color:#7A3032;">Parent / Guardian Information</h3>
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="padding:8px;border-bottom:1px solid #ddd;"><b>Father's Name</b></td><td style="padding:8px;border-bottom:1px solid #ddd;">${safeText(application.father_name)}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #ddd;"><b>Father's Mobile</b></td><td style="padding:8px;border-bottom:1px solid #ddd;">${safeText(application.father_mobile)}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #ddd;"><b>Mother's Name</b></td><td style="padding:8px;border-bottom:1px solid #ddd;">${safeText(application.mother_name)}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #ddd;"><b>Mother's Mobile</b></td><td style="padding:8px;border-bottom:1px solid #ddd;">${safeText(application.mother_mobile)}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #ddd;"><b>WhatsApp Number</b></td><td style="padding:8px;border-bottom:1px solid #ddd;">${safeText(application.whatsapp_number)}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #ddd;"><b>Email</b></td><td style="padding:8px;border-bottom:1px solid #ddd;">${safeText(application.email)}</td></tr>
        </table>

        <h3 style="color:#7A3032;">Residential Address</h3>
        <p>${safeText(application.residential_address)}</p>

        <div style="background:#F8F5EF;padding:14px;margin-top:20px;">
          <b>Receipt attached:</b> The PDF application receipt is attached to this email.
        </div>

        <p style="font-size:13px;color:#75665C;margin-top:24px;">
          This is an automated notification from the Little Star Public School admissions system.
        </p>
      </div>
    </div>
  `;

  const { data, error } = await resend.emails.send({
    from: sender,
    to: [recipient],
    subject,
    html,
    attachments,
  });

  if (error) {
    throw new Error(error.message || "Resend could not send the admission email.");
  }

  if (!data?.id) {
    throw new Error("Resend did not return an email ID.");
  }

  return {
    success: true,
    providerMessageId: data.id,
  };
}
