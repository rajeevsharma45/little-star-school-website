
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
  drawText(
    page,
    label.toUpperCase(),
    x,
    y,
    fonts.bold,
    8,
    COLORS.muted
  );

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

function drawWrappedText(
  page,
  value,
  x,
  y,
  maxWidth,
  font,
  size,
  color,
  lineHeight = 13,
  maxLines = 3
) {
  const text = safeText(value);
  const words = text.split(/\s+/);
  const lines = [];
  let currentLine = "";

  for (const word of words) {
    const candidate = currentLine
      ? `${currentLine} ${word}`
      : word;

    if (
      font.widthOfTextAtSize(candidate, size) <= maxWidth
    ) {
      currentLine = candidate;
    } else {
      if (currentLine) {
        lines.push(currentLine);
      }

      currentLine = word;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  const visibleLines = lines.slice(0, maxLines);

  if (lines.length > maxLines) {
    let lastLine = visibleLines[maxLines - 1];

    while (
      lastLine.length > 0 &&
      font.widthOfTextAtSize(`${lastLine}...`, size) > maxWidth
    ) {
      lastLine = lastLine.slice(0, -1);
    }

    visibleLines[maxLines - 1] = `${lastLine}...`;
  }

  visibleLines.forEach((line, index) => {
    page.drawText(line, {
      x,
      y: y - index * lineHeight,
      font,
      size,
      color,
    });
  });

  return visibleLines.length;
}

export async function generateAdmissionReceipt({
  applicationNo,
  application,
}) {
  if (!applicationNo || !application) {
    throw new Error(
      "Application number and application details are required."
    );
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
  const contentWidth = width - margin * 2;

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

    const dimensions = logo.scale(1);
    const scale = Math.min(
      65 / dimensions.width,
      65 / dimensions.height
    );

    page.drawImage(logo, {
      x: margin,
      y: height - 105,
      width: dimensions.width * scale,
      height: dimensions.height * scale,
    });
  } catch {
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
  drawText(
    page,
    "APPLICATION RECEIPT",
    margin,
    630,
    bold,
    19,
    COLORS.maroon
  );

  drawText(
    page,
    "Application received successfully",
    margin,
    608,
    regular,
    10,
    COLORS.muted
  );

  // Application number
  page.drawRectangle({
    x: margin,
    y: 535,
    width: contentWidth,
    height: 48,
    color: COLORS.ivory,
    borderColor: COLORS.border,
    borderWidth: 0.8,
  });

  drawText(
    page,
    "APPLICATION NUMBER",
    margin + 14,
    568,
    bold,
    8,
    COLORS.muted
  );

  drawText(
    page,
    applicationNo,
    margin + 14,
    550,
    bold,
    14,
    COLORS.maroon
  );

  // Student details
  drawText(
    page,
    "STUDENT DETAILS",
    margin,
    510,
    bold,
    11,
    COLORS.maroon
  );

  drawField(
    page,
    "Student Name",
    application.student_name,
    margin,
    480,
    fonts
  );

  drawField(
    page,
    "Applying For",
    application.applying_class,
    310,
    480,
    fonts
  );

  drawField(
    page,
    "Gender",
    application.gender,
    margin,
    435,
    fonts
  );

  drawField(
    page,
    "Date of Birth",
    application.date_of_birth,
    210,
    435,
    fonts
  );

  drawField(
    page,
    "Blood Group",
    application.blood_group,
    390,
    435,
    fonts
  );

  // Parent details
  page.drawLine({
    start: { x: margin, y: 405 },
    end: { x: width - margin, y: 405 },
    thickness: 0.7,
    color: COLORS.border,
  });

  drawText(
    page,
    "PARENT / GUARDIAN DETAILS",
    margin,
    385,
    bold,
    11,
    COLORS.maroon
  );

  drawField(
    page,
    "Father's Name",
    application.father_name,
    margin,
    355,
    fonts
  );

  drawField(
    page,
    "Father's Mobile",
    application.father_mobile,
    310,
    355,
    fonts
  );

  drawField(
    page,
    "Mother's Name",
    application.mother_name,
    margin,
    305,
    fonts
  );

  drawField(
    page,
    "Mother's Mobile",
    application.mother_mobile,
    310,
    305,
    fonts
  );

  drawField(
    page,
    "WhatsApp Number",
    application.whatsapp_number,
    margin,
    255,
    fonts
  );

  drawField(
    page,
    "Email Address",
    application.email,
    310,
    255,
    fonts
  );

  // Residential address
  page.drawLine({
    start: { x: margin, y: 220 },
    end: { x: width - margin, y: 220 },
    thickness: 0.7,
    color: COLORS.border,
  });

  drawText(
    page,
    "RESIDENTIAL ADDRESS",
    margin,
    200,
    bold,
    9,
    COLORS.muted
  );

  drawWrappedText(
    page,
    application.residential_address,
    margin,
    180,
    contentWidth,
    regular,
    9,
    COLORS.text,
    13,
    3
  );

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
    132,
    fonts
  );

  // Important notice
  const noticeY = 62;
  const noticeHeight = 58;

  page.drawRectangle({
    x: margin,
    y: noticeY,
    width: contentWidth,
    height: noticeHeight,
    color: COLORS.ivory,
    borderColor: COLORS.border,
    borderWidth: 0.7,
  });

  drawText(
    page,
    "IMPORTANT NOTICE",
    margin + 12,
    noticeY + 43,
    bold,
    9,
    COLORS.maroon
  );

  drawText(
    page,
    "This receipt confirms that the school has received your application.",
    margin + 12,
    noticeY + 29,
    regular,
    8,
    COLORS.text
  );

  drawText(
    page,
    "It is not an admission confirmation. Admission is subject to the",
    margin + 12,
    noticeY + 17,
    regular,
    8,
    COLORS.text
  );

  drawText(
    page,
    "school's verification and admission process.",
    margin + 12,
    noticeY + 5,
    regular,
    8,
    COLORS.text
  );

  // Footer
  page.drawLine({
    start: { x: margin, y: 45 },
    end: { x: width - margin, y: 45 },
    thickness: 0.7,
    color: COLORS.border,
  });

  drawText(
    page,
    "Little Star Public School | Jharsuguda, Odisha",
    margin,
    29,
    regular,
    8,
    COLORS.muted
  );

  drawText(
    page,
    "Keep this receipt for future reference.",
    margin,
    16,
    regular,
    8,
    COLORS.muted
  );

  const pdfBytes = await pdf.save();

  return Buffer.from(pdfBytes);
}
