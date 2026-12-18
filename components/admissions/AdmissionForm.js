
"use client";

import { useState } from "react";

const classes = ["Nursery", "LKG", "UKG"];

const inputClass =
  "mt-1.5 w-full rounded-lg border border-[#E8DDC9] bg-white px-3.5 py-3 text-sm text-[#493A35] outline-none transition focus:border-[#C24D4A] focus:ring-2 focus:ring-[#C24D4A]/10";

const labelClass = "block text-sm font-semibold text-[#493A35]";

function Field({
  label,
  name,
  type = "text",
  required = false,
  ...props
}) {
  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label} {required && <span className="text-[#C24D4A]">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        className={inputClass}
        {...props}
      />
    </div>
  );
}

function SelectField({ label, name, options, required = false }) {
  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label} {required && <span className="text-[#C24D4A]">*</span>}
      </label>
      <select
        id={name}
        name={name}
        required={required}
        defaultValue=""
        className={inputClass}
      >
        <option value="" disabled>
          Select {label.toLowerCase()}
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

function Section({ number, title, description, children }) {
  return (
    <section className="rounded-2xl border border-[#E8DDC9] bg-white p-5 sm:p-7">
      <div className="mb-6 flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C24D4A]/10 text-sm font-bold text-[#C24D4A]">
          {number}
        </div>
        <div>
          <h2 className="text-lg font-bold text-[#493A35]">{title}</h2>
          <p className="mt-1 text-sm text-[#75665C]">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function DocumentInput({
  label,
  name,
  accept = ".jpg,.jpeg,.png,.pdf",
  required = false,
  help = "JPG, PNG or PDF. Maximum size: 5 MB.",
}) {
  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label} {required && <span className="text-[#C24D4A]">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type="file"
        accept={accept}
        required={required}
        className="mt-2 block w-full text-sm text-[#75665C] file:mr-3 file:rounded-lg file:border-0 file:bg-[#C24D4A]/10 file:px-4 file:py-2 file:font-semibold file:text-[#7A3032]"
      />
      <p className="mt-1 text-xs text-[#75665C]">{help}</p>
    </div>
  );
}

function AadhaarSection({ title, prefix }) {
  return (
    <div className="space-y-4 rounded-xl border border-[#E8DDC9] p-5">
      <h3 className="font-semibold text-[#493A35]">{title}</h3>

      <Field
        label="12-digit Aadhaar Number (Optional)"
        name={`${prefix}_aadhaar`}
        placeholder="Enter 12-digit Aadhaar number"
        inputMode="numeric"
        pattern="[0-9]{12}"
        maxLength={12}
        autoComplete="off"
      />

      <DocumentInput
        label="Aadhaar Document (Optional)"
        name={`${prefix}_aadhaar_document`}
      />
    </div>
  );
}

function validateFile(file, allowedTypes) {
  if (!file || file.size === 0) return "Please select a file.";

  if (file.size > 5 * 1024 * 1024) {
    return "File size must not exceed 5 MB.";
  }

  if (!allowedTypes.includes(file.type)) {
    return "Unsupported file format.";
  }

  return null;
}

export default function AdmissionForm() {
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [applicationNo, setApplicationNo] = useState("");
  const [progress, setProgress] = useState("");

  async function uploadDocument(documentType, file) {
    const formData = new FormData();
    formData.append("documentType", documentType);
    formData.append("file", file);

    const response = await fetch("/api/admissions/upload", {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.error || `Upload failed: ${documentType}`);
    }

    return result;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;

    if (!form.reportValidity()) return;

    setSubmitting(true);
    setMessage("");
    setApplicationNo("");
    setProgress("");

    try {
      const formData = new FormData(form);

      const studentPhoto = formData.get("student_photo");

      const studentPhotoError = validateFile(studentPhoto, [
        "image/jpeg",
        "image/png",
        "image/webp",
      ]);

      if (studentPhotoError) {
        throw new Error(`Student photograph: ${studentPhotoError}`);
      }

      const documentFields = [
        {
          field: "student_aadhaar_document",
          type: "student_aadhaar",
        },
        {
          field: "father_aadhaar_document",
          type: "father_aadhaar",
        },
        {
          field: "mother_aadhaar_document",
          type: "mother_aadhaar",
        },
        {
          field: "student_alternative_id",
          type: "student_alternative_id",
        },
      ];

      const filesToUpload = [
        {
          type: "student_photo",
          file: studentPhoto,
          allowed: ["image/jpeg", "image/png", "image/webp"],
        },
      ];

      for (const item of documentFields) {
        const file = formData.get(item.field);

        if (file instanceof File && file.size > 0) {
          filesToUpload.push({
            type: item.type,
            file,
            allowed:
              item.type === "student_alternative_id" ||
              item.type.endsWith("_aadhaar")
                ? ["image/jpeg", "image/png", "application/pdf"]
                : [],
          });
        }
      }

      // Check optional documents before starting the upload session.
      for (const item of filesToUpload) {
        const error = validateFile(item.file, item.allowed);
        if (error) {
          throw new Error(`${item.type}: ${error}`);
        }
      }

      // 1. Create a server-side upload session.
      setProgress("Preparing secure document upload...");

      const sessionResponse = await fetch(
        "/api/admissions/upload-session",
        { method: "POST" }
      );

      const sessionResult = await sessionResponse.json();

      if (!sessionResponse.ok || !sessionResult.success) {
        throw new Error(
          sessionResult.error || "Could not start the upload session."
        );
      }

      // 2. Upload documents one by one.
      for (let i = 0; i < filesToUpload.length; i++) {
        const item = filesToUpload[i];

        setProgress(
          `Uploading document ${i + 1} of ${filesToUpload.length}...`
        );

        await uploadDocument(item.type, item.file);
      }

      // 3. Prepare application data.
      const application = {};

            for (const [key, value] of formData.entries()) {
        if (value instanceof File) continue;

        if (key === "privacy_consent" || key === "whatsapp_consent") {
          application[key] = value === "true";
        } else {
          application[key] = value;
        }
      }

      // Unchecked checkboxes are not included in FormData.
      application.whatsapp_consent =
        formData.get("whatsapp_consent") === "true";

      setProgress("Submitting your application...");

      // 4. Submit the application.
      const response = await fetch("/api/admissions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(application),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const details = result.details
          ? Object.entries(result.details)
              .map(([field, error]) => `${field}: ${error}`)
              .join(" ")
          : "";

        throw new Error(
          [result.error || "Application submission failed.", details]
            .filter(Boolean)
            .join(" ")
        );
      }

      setApplicationNo(result.applicationNo);
      setMessage(result.message || "Application submitted successfully.");
      setProgress("");

      form.reset();

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      setMessage(error.message || "Something went wrong. Please try again.");
      setProgress("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F5EF] px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm">
            <img
              src="/logo/logo.png"
              alt="Little Star Public School"
              className="h-12 w-12 object-contain"
            />
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C24D4A]">
            Little Star Public School
          </p>

          <h1 className="mt-2 text-2xl font-extrabold text-[#493A35] sm:text-3xl">
            Kindergarten Admission Form
          </h1>

          <p className="mt-2 text-sm text-[#75665C]">
            Academic Session 2027–28
          </p>

          <div className="mx-auto mt-5 inline-flex rounded-full bg-[#C24D4A]/10 px-4 py-2 text-sm font-semibold text-[#7A3032]">
            Admissions Open · Nursery, LKG & UKG
          </div>
        </div>

        {message && (
          <div
            role="status"
            className={`mb-6 rounded-xl border p-4 text-sm ${
              applicationNo
                ? "border-green-200 bg-green-50 text-green-800"
                : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            <p className="font-bold">
              {applicationNo
                ? "Application submitted successfully."
                : "Unable to complete your application."}
            </p>

            <p className="mt-1">{message}</p>

            {applicationNo && (
              <div className="mt-4 rounded-lg border border-green-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide">
                  Your Application Number
                </p>
                <p className="mt-1 text-xl font-extrabold tracking-wide">
                  {applicationNo}
                </p>
                <p className="mt-2 text-xs">
                  Please save this number for future admission enquiries.
                </p>
              </div>
            )}
          </div>
        )}

        {progress && (
          <div className="mb-6 rounded-xl border border-[#E8DDC9] bg-white p-4 text-sm text-[#493A35]">
            <p className="font-semibold">{progress}</p>
            <p className="mt-1 text-xs text-[#75665C]">
              Please keep this page open and do not refresh it.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Section
            number="01"
            title="Student Details"
            description="Enter the child's personal information."
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field
                  label="Student's Full Name"
                  name="student_name"
                  placeholder="Enter child's full name"
                  required
                />
              </div>

              <SelectField
                label="Applying for Class"
                name="applying_class"
                options={classes}
                required
              />

              <SelectField
                label="Gender"
                name="gender"
                options={["Male", "Female", "Other"]}
                required
              />

              <Field
                label="Date of Birth"
                name="date_of_birth"
                type="date"
                required
              />

              <SelectField
                label="Blood Group"
                name="blood_group"
                options={[
                  "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown",
                ]}
              />

              <SelectField
                label="Social Category"
                name="social_category"
                options={["General", "SC", "ST", "OBC", "Other"]}
              />

              <Field
                label="Religion"
                name="religion"
                placeholder="Enter religion"
              />

              <Field
                label="Mother Tongue"
                name="mother_tongue"
                placeholder="Enter mother tongue"
              />

              <div className="sm:col-span-2">
                <DocumentInput
                  label="Student's Passport-size Photograph"
                  name="student_photo"
                  accept=".jpg,.jpeg,.png,.webp"
                  required
                  help="JPG, PNG or WEBP. Maximum size: 5 MB."
                />
              </div>
            </div>
          </Section>

          <Section
            number="02"
            title="Identity Information"
            description="Aadhaar is optional. You may provide an alternative identity document. Lack of Aadhaar will not prevent submission of this application."
          >
            <div className="space-y-5">
              <AadhaarSection
                title="Student's Aadhaar (Optional)"
                prefix="student"
              />

              <div className="rounded-xl border border-[#E8DDC9] p-5">
                <h3 className="font-semibold text-[#493A35]">
                  Alternative Student Identity Document (Optional)
                </h3>
                <p className="mt-1 mb-4 text-xs text-[#75665C]">
                  If Aadhaar is unavailable, you may provide another identity
                  document for verification.
                </p>
                <DocumentInput
                  label="Alternative Identity Document"
                  name="student_alternative_id"
                />
              </div>

              <AadhaarSection
                title="Father's Aadhaar (Optional)"
                prefix="father"
              />

              <AadhaarSection
                title="Mother's Aadhaar (Optional)"
                prefix="mother"
              />
            </div>
          </Section>

          <Section
            number="03"
            title="Father's Details"
            description="Provide the father's contact and occupation information."
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Father's Full Name"
                name="father_name"
                placeholder="Enter father's name"
                required
              />

              <Field
                label="Occupation"
                name="father_occupation"
                placeholder="Enter occupation"
              />

              <Field
                label="Mobile Number"
                name="father_mobile"
                type="tel"
                placeholder="10-digit mobile number"
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                required
              />
            </div>
          </Section>

          <Section
            number="04"
            title="Mother's Details"
            description="Provide the mother's contact and occupation information."
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Mother's Full Name"
                name="mother_name"
                placeholder="Enter mother's name"
                required
              />

              <Field
                label="Occupation"
                name="mother_occupation"
                placeholder="Enter occupation"
              />

              <Field
                label="Mobile Number"
                name="mother_mobile"
                type="tel"
                placeholder="10-digit mobile number"
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                required
              />
            </div>
          </Section>

          <Section
            number="05"
            title="Contact & Address"
            description="Provide the contact details where the school can reach you."
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Email Address"
                name="email"
                type="email"
                placeholder="parent@example.com"
              />

              <Field
                label="WhatsApp Number"
                name="whatsapp_number"
                type="tel"
                placeholder="10-digit WhatsApp number"
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                required
              />

              <div className="sm:col-span-2">
                <label
                  className={labelClass}
                  htmlFor="residential_address"
                >
                  Complete Residential Address
                  <span className="text-[#C24D4A]"> *</span>
                </label>

                <textarea
                  id="residential_address"
                  name="residential_address"
                  rows={4}
                  required
                  placeholder="House number, street, locality, city, district, state and PIN code"
                  className={inputClass}
                />
              </div>
            </div>
          </Section>

          <Section
            number="06"
            title="Parent Declaration"
            description="Please read and confirm before proceeding."
          >
            <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-[#493A35]">
              <input
                type="checkbox"
                name="privacy_consent"
                value="true"
                required
                className="mt-1 h-4 w-4 shrink-0 accent-[#C24D4A]"
              />

              <span>
                I declare that the information provided in this application
                is accurate to the best of my knowledge. I understand that the
                school may contact me regarding this admission application
                through the contact details provided above.
                <span className="text-[#C24D4A]"> *</span>
              </span>
            </label>

            {/* New optional WhatsApp consent */}
            <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm leading-6 text-[#493A35]">
              <input
                type="checkbox"
                name="whatsapp_consent"
                value="true"
                className="mt-1 h-4 w-4 shrink-0 accent-[#C24D4A]"
              />

              <span>
                I agree to receive admission application updates and
                confirmation messages from Little Star Public School through
                WhatsApp on the number provided above. This consent is
                optional and can be withdrawn at any time.
              </span>
            </label>
            
          </Section>

          <div className="rounded-2xl border border-[#E8DDC9] bg-white p-5 sm:p-7">
            <p className="mb-5 text-xs leading-5 text-[#75665C]">
              Fields marked with an asterisk (*) are mandatory. Please review
              all information before submitting.
            </p>

            <button
              type="submit"
              disabled={submitting || Boolean(applicationNo)}
              className="w-full rounded-xl bg-[#C24D4A] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#A83E3B] focus:outline-none focus:ring-2 focus:ring-[#C24D4A] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Submitting Application..."
                : applicationNo
                  ? "Application Submitted"
                  : "Submit Admission Application"}
            </button>

            <p className="mt-3 text-center text-xs text-[#75665C]">
              Your application details and documents will be securely submitted
              to the school.
            </p>
          </div>
        </form>

        <footer className="mt-8 text-center text-xs leading-6 text-[#75665C]">
          <p className="font-semibold text-[#493A35]">
            Little Star Public School
          </p>
          <p>Power House Road, Sarbahal, Jharsuguda, Odisha – 768201</p>
          <p>Academic Session 2027–28</p>
        </footer>
      </div>
    </div>
  );
}
