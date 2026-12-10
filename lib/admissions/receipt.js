
import "server-only";

import fs from "node:fs/promises";
import path from "node:path";
import {
  PDFDocument,
  StandardFonts,
  rgb,
} from "pdf-lib";

const COLORS = {
  terracotta: rgb(0.76, 0.30, 0.29),
  maroon: rgb(0.48, 0.19, 0.20),
  text: rgb(0.29, 0.23, 0.21),
  muted: rgb(0.46, 0.40, 0.36),
  border: rgb(0.88, 0.84, 0.79),
  ivory: rgb(0.97, 0.96, 0.94),
  white: rgb(1, 1, 1),
};

function safeText(value) {
  if (value === null || value === undefined || value === "") {
    return "Not provided";
  }

  return String(value)
    .replace(/[^\x20-\x7E]/g, " ")
    .trim();
}

function drawText(page, text, x, y, font, size, color) {
  page.drawText(safeText(text), {
    x,
    y,
    font,
    size,
    color,
  });
}

function drawField(page, label, value, x, y, fonts) {
  drawText(page, label.toUpperCase(), x, y, fonts.bold, 8, COLORS.muted);

  drawText(
    page,
    value,
    x,
    y - 17,
    fonts.regular,
    10,
    COLORS.text
  );
}

export async function generateAdmissionReceipt({
  applicationNo,
  application,
}) {
  if (!applicationNo || !application) {
    throw new Error("Application number and application details are required.");
  }

  const pdf = await PDFDocument.create();

  pdf.setTitle(`Admission Application Receipt - ${applicationNo}`);
  pdf.setAuthor("Little Star Public School");
  pdf.setSubject("Admission Application Receipt 2027-28");
  pdf.setCreator("Little Star Public School Admissions System");

  const page = pdf.addPage([595.28, 841.89]);

  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const fonts = { regular, bold };

  const { width, height } = page.getSize();
  const margin = 42;

  // Background
  page.drawRectangle({
    x: 0,
    y: 0,
    width,
    height,
    color: COLORS.white,
  });

  // Header
  page.drawRectangle({
    x: 0,
    y: height - 145,
    width,
    height: 145,
    color: COLORS.ivory,
  });

  // School logo
  try {
    const logoPath = path.join(
      process.cwd(),
      "public",
      "logo",
      "logo.png"
    );

    const logoBytes = await fs.readFile(logoPath);
    const logo = await pdf.embedPng(logoBytes);

    const logoDimensions = logo.scale(0.55);

    page.drawImage(logo, {
      x: margin,
      y: height - 105,
      width: Math.min(logoDimensions.width, 65),
      height: Math.min(logoDimensions.height, 65),
    });
  } catch (error) {
    console.warn("Receipt logo could not be loaded.");
  }

  drawText(
    page,
    "LITTLE STAR PUBLIC SCHOOL",
    125,
    height - 55,
    bold,
    17,
    COLORS.maroon
  );

  drawText(
    page,
    "Power House Road, Sarbahal, Jharsuguda, Odisha - 768201, India",
    125,
    height - 75,
    regular,
    8,
    COLORS.muted
  );

  drawText(
    page,
    "Website: littlestarpublicschool.com",
    125,
    height - 91,
    regular,
    8,
    COLORS.muted
  );

  drawText(
    page,
    "ADMISSION SESSION 2027-28",
    125,
    height - 112,
    bold,
    9,
    COLORS.terracotta
  );

  // Receipt heading
  let y = height - 190;

  drawText(
    page,
    "APPLICATION RECEIPT",
    margin,
    y,
    bold,
    19,
    COLORS.maroon
  );

  y -= 28;

  drawText(
    page,
    "Application received successfully",
    margin,
    y,
    regular,
    10,
    COLORS.muted
  );

  // Application number box
  y -= 48;

  page.drawRectangle({
    x: margin,
    y: y - 13,
    width: width - margin * 2,
    height: 48,
    color: COLORS.ivory,
    borderColor: COLORS.border,
    borderWidth: 0.8,
  });

  drawText(
    page,
    "APPLICATION NUMBER",
    margin + 14,
    y + 15,
    bold,
    8,
    COLORS.muted
  );

  drawText(
    page,
    applicationNo,
    margin + 14,
    y - 2,
    bold,
    14,
    COLORS.maroon
  );

  y -= 55;

  // Submission information
  drawText(
    page,
    "STUDENT DETAILS",
    margin,
    y,
    bold,
    11,
    COLORS.maroon
  );

  y -= 30;

  drawField(
    page,
    "Student Name",
    application.student_name,
    margin,
    y,
    fonts
  );

  drawField(
    page,
    "Applying For",
    application.applying_class,
    310,
    y,
    fonts
  );

  y -= 55;

  drawField(
    page,
    "Gender",
    application.gender,
    margin,
    y,
    fonts
  );

  drawField(
    page,
    "Date of Birth",
    application.date_of_birth,
    210,
    y,
    fonts
  );

  drawField(
    page,
    "Blood Group",
    application.blood_group,
    390,
    y,
    fonts
  );

  y -= 55;

  // Parent details
  page.drawLine({
    start: { x: margin, y: y + 20 },
    end: { x: width - margin, y: y + 20 },
    thickness: 0.7,
    color: COLORS.border,
  });

  drawText(
    page,
    "PARENT / GUARDIAN DETAILS",
    margin,
    y,
    bold,
    11,
    COLORS.maroon
  );

  y -= 30;

  drawField(
    page,
    "Father's Name",
    application.father_name,
    margin,
    y,
    fonts
  );

  drawField(
    page,
    "Father's Mobile",
    application.father_mobile,
    310,
    y,
    fonts
  );

  y -= 48;

  drawField(
    page,
    "Mother's Name",
    application.mother_name,
    margin,
    y,
    fonts
  );

  drawField(
    page,
    "Mother's Mobile",
    application.mother_mobile,
    310,
    y,
    fonts
  );

  y -= 48;

  drawField(
    page,
    "WhatsApp Number",
    application.whatsapp_number,
    margin,
    y,
    fonts
  );

  drawField(
    page,
    "Email Address",
    application.email,
    310,
    y,
    fonts
  );

  y -= 55;

  // Address
  page.drawLine({
    start: { x: margin, y: y + 20 },
    end: { x: width - margin, y: y + 20 },
    thickness: 0.7,
    color: COLORS.border,
  });

  drawText(
    page,
    "RESIDENTIAL ADDRESS",
    margin,
    y,
    bold,
    9,
    COLORS.muted
  );

  y -= 20;

  drawText(
    page,
    application.residential_address,
    margin,
    y,
    regular,
    9,
    COLORS.text
  );

  y -= 55;

  // Submission date
  const submittedDate = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "long",
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  drawField(
    page,
    "Submission Date",
    submittedDate,
    margin,
    y,
    fonts
  );

  y -= 65;

  // Important notice
  page.drawRectangle({
    x: margin,
    y: y - 48,
    width: width - margin * 2,
    height: 62,
    color: COLORS.ivory,
    borderColor: COLORS.border,
    borderWidth: 0.7,
  });

  drawText(
    page,
    "IMPORTANT NOTICE",
    margin + 12,
    y - 4,
    bold,
    9,
    COLORS.maroon
  );

  drawText(
    page,
    "This receipt confirms that the school has received your application.",
    margin + 12,
    y - 20,
    regular,
    8,
    COLORS.text
  );

  drawText(
    page,
    "It is not an admission confirmation. Admission is subject to the",
    margin + 12,
    y - 33,
    regular,
    8,
    COLORS.text
  );

  drawText(
    page,
    "school's verification and admission process.",
    margin + 12,
    y - 45,
    regular,
    8,
    COLORS.text
  );

  // Footer
  page.drawLine({
    start: { x: margin, y: 48 },
    end: { x: width - margin, y: 48 },
    thickness: 0.7,
    color: COLORS.border,
  });

  drawText(
    page,
    "Little Star Public School | Jharsuguda, Odisha",
    margin,
    32,
    regular,
    8,
    COLORS.muted
  );

  drawText(
    page,
    "Keep this receipt for future reference.",
    margin,
    19,
    regular,
    8,
    COLORS.muted
  );

  const pdfBytes = await pdf.save();

  return Buffer.from(pdfBytes);
}
