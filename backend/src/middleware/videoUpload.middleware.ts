import multer from "multer";
import path from "path";
import { mkdirSync } from "fs";
import { randomUUID } from "crypto";

// Upload directory
const uploadDirectory = path.resolve(
  __dirname,
  "../../uploads/videos"
);

// Create directory automatically if it doesn't exist
mkdirSync(uploadDirectory, { recursive: true });

// Allowed video formats
const allowedMimeTypes = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

const allowedExtensions = [".mp4", ".webm", ".mov"];

// Configure storage
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const uniqueFilename = `${randomUUID()}${extension}`;

    cb(null, uniqueFilename);
  },
});

// Validate uploaded video
const fileFilter = (
  _req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const extension = path.extname(file.originalname).toLowerCase();

  const validMimeType = allowedMimeTypes.includes(file.mimetype);
  const validExtension = allowedExtensions.includes(extension);

  if (validMimeType && validExtension) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Invalid video format. Only MP4, WEBM and MOV files are allowed."
      )
    );
  }
};

// Configure Multer
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 500 * 1024 * 1024, // Maximum 500 MB
    files: 1,
  },
});

// Export middleware
export const uploadVideo = upload.single("video");