
import "server-only";

import { generateAdmissionReceipt } from "./receipt";
import { sendAdmissionEmail } from "../email/send-admission-email";

export async function processAdmissionEmail({
  supabase,
  applicationId,
  applicationNo,
  application,
  documents,
}) {
  let notificationId = null;

  // Create a pending notification record.
  try {
    const { data, error } = await supabase
      .from("admission_notifications")
      .insert({
        admission_id: applicationId,
        channel: "email",
        status: "pending",
      })
      .select("id")
      .single();

    if (error) {
      console.error("Email notification record creation failed:", error.message);
    } else {
      notificationId = data.id;
    }
  } catch (error) {
    console.error("Email notification logging error:", error.message);
  }

  try {
    // Generate the PDF receipt in memory.
    const receiptPdf = await generateAdmissionReceipt({
      applicationNo,
      application,
    });

    // Send the email through Resend.
    const result = await sendAdmissionEmail({
  supabase,
  applicationNo,
  application,
  receiptPdf,
  documents,
});

    // Update notification status after provider acceptance.
    if (notificationId) {
      const { error } = await supabase
        .from("admission_notifications")
        .update({
          status: "sent",
          provider_message_id: result.providerMessageId,
          attempts: 1,
          sent_at: new Date().toISOString(),
          error_message: null,
        })
        .eq("id", notificationId);

      if (error) {
        console.error("Email sent, but notification update failed:", error.message);
      }
    }

    return {
      status: "sent",
      providerMessageId: result.providerMessageId,
    };
  } catch (error) {
    const errorMessage = String(
      error?.message || "Email notification failed."
    ).slice(0, 1000);

    console.error("Admission email delivery failed:", errorMessage);

    if (notificationId) {
      const { error: updateError } = await supabase
        .from("admission_notifications")
        .update({
          status: "failed",
          attempts: 1,
          error_message: errorMessage,
        })
        .eq("id", notificationId);

      if (updateError) {
        console.error(
          "Failed to record email failure:",
          updateError.message
        );
      }
    }

    return {
      status: "failed",
      error: "The application was saved, but the school email could not be sent.",
    };
  }
}
