
const fs = require("fs");
const path = require("path");

const imageDirectory = path.join(
  process.cwd(),
  "public",
  "images",
  "media"
);

const outputDirectory = path.join(process.cwd(), "data");
const outputFile = path.join(outputDirectory, "media.js");

const supportedExtensions = [".jpg", ".jpeg", ".png", ".webp", ".avif"];

function generateMediaList() {
  if (!fs.existsSync(imageDirectory)) {
    fs.mkdirSync(imageDirectory, { recursive: true });
  }

  const files = fs
    .readdirSync(imageDirectory, { withFileTypes: true })
    .filter((file) => file.isFile())
    .map((file) => file.name)
    .filter((file) =>
      supportedExtensions.includes(path.extname(file).toLowerCase())
    )
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const images = files.map((file, index) => {
    const title = path
      .parse(file)
      .name
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    return {
      id: index + 1,
      src: `/images/media/${encodeURIComponent(file)}`,
      alt: `Little Star Public School - ${title}`,
    };
  });

  fs.mkdirSync(outputDirectory, { recursive: true });

  const content =
    "// Automatically generated. Do not edit manually.\n\n" +
    `export const mediaImages = ${JSON.stringify(images, null, 2)};\n`;

  fs.writeFileSync(outputFile, content);

  console.log(`Media gallery generated: ${images.length} images.`);
}

generateMediaList();
