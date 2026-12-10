
import "server-only";

const MOBILE_REGEX = /^[6-9][0-9]{9}$/;
const AADHAAR_REGEX = /^[0-9]{12}$/;

const ALLOWED_DOCUMENT_TYPES = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "application/pdf": [".pdf"],
};

export function validateMobile(value) {
  return MOBILE_REGEX.test(String(value || "").trim());
}

export function validateAadhaar(value) {
  return AADHAAR_REGEX.test(String(value || "").trim());
}

export function validateApplication(data) {
  const errors = {};

  const requiredFields = [
    "student_name",
    "applying_class",
    "gender",
    "date_of_birth",
    "father_name",
    "father_mobile",
    "mother_name",
    "mother_mobile",
    "whatsapp_number",
    "residential_address",
  ];

  for (const field of requiredFields) {
    if (!String(data[field] || "").trim()) {
      errors[field] = "This field is required.";
    }
  }

  if (
    data.applying_class &&
    !["Nursery", "LKG", "UKG"].includes(data.applying_class)
  ) {
    errors.applying_class = "Invalid admission class.";
  }

  for (const field of [
    "father_mobile",
    "mother_mobile",
    "whatsapp_number",
  ]) {
    if (data[field] && !validateMobile(data[field])) {
      errors[field] = "Enter a valid 10-digit Indian mobile number.";
    }
  }

  for (const field of [
    "student_aadhaar",
    "father_aadhaar",
    "mother_aadhaar",
  ]) {
    if (data[field] && !validateAadhaar(data[field])) {
      errors[field] = "Enter a valid 12-digit Aadhaar number.";
    }
  }

  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (data.privacy_consent !== true) {
    errors.privacy_consent = "Consent is required.";
  }

  const dob = new Date(data.date_of_birth);

  if (
    data.date_of_birth &&
    (Number.isNaN(dob.getTime()) || dob > new Date())
  ) {
    errors.date_of_birth = "Enter a valid date of birth.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateDocument(file, options = {}) {
  const {
    required = false,
    maxSize = 5 * 1024 * 1024,
    allowedTypes = Object.keys(ALLOWED_DOCUMENT_TYPES),
  } = options;

  if (!file) {
    return required
      ? { valid: false, error: "This document is required." }
      : { valid: true };
  }

  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: "Unsupported file format." };
  }

  if (!file.size || file.size > maxSize) {
    return { valid: false, error: "File size must not exceed 5 MB." };
  }

  return { valid: true };
}
