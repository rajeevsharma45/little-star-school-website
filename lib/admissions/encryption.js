
import "server-only";
import crypto from "node:crypto";

const ALGORITHM = "aes-256-gcm";

function getEncryptionKey() {
  const encodedKey = process.env.AADHAAR_ENCRYPTION_KEY;

  if (!encodedKey) {
    throw new Error("AADHAAR_ENCRYPTION_KEY is not configured.");
  }

  const key = Buffer.from(encodedKey, "base64");

  if (key.length !== 32) {
    throw new Error(
      "AADHAAR_ENCRYPTION_KEY must decode to exactly 32 bytes."
    );
  }

  return key;
}

export function encryptAadhaar(aadhaar) {
  if (!/^[0-9]{12}$/.test(aadhaar)) {
    throw new Error("Invalid Aadhaar number.");
  }

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(
    ALGORITHM,
    getEncryptionKey(),
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(aadhaar, "utf8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    "v1",
    iv.toString("base64"),
    authTag.toString("base64"),
    encrypted.toString("base64"),
  ].join(":");
}

export function decryptAadhaar(encryptedValue) {
  const [version, ivValue, authTagValue, encryptedData] =
    encryptedValue.split(":");

  if (
    version !== "v1" ||
    !ivValue ||
    !authTagValue ||
    !encryptedData
  ) {
    throw new Error("Invalid encrypted Aadhaar format.");
  }

  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    getEncryptionKey(),
    Buffer.from(ivValue, "base64")
  );

  decipher.setAuthTag(Buffer.from(authTagValue, "base64"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedData, "base64")),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}
