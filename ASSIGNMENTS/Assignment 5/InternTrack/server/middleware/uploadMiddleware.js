import multer from 'multer';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const storage = multer.memoryStorage();

export const resumeUpload = multer({
  storage,
  limits: {
    fileSize: env.MAX_RESUME_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const isPdfMime = file.mimetype === 'application/pdf';
    const isPdfExt = file.originalname?.toLowerCase().endsWith('.pdf');
    if (!isPdfMime && !isPdfExt) {
      return cb(new ApiError(400, 'Only PDF files (.pdf) are allowed for resumes.'));
    }
    return cb(null, true);
  },
});
