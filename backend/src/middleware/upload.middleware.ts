import multer from 'multer';
import fs from 'fs';
import path from 'path';

const uploadDir =
  process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const timestamp = Date.now();
    const sanitizedFilename = file.originalname.replace(
      /[^a-zA-Z0-9.\-_]/g,
      '_',
    );
    cb(null, `${timestamp}-${sanitizedFilename}`);
  },
});

export const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880', 10), // Standard: 5 MB
  },
  fileFilter: (_req, file, cb) => {
    const allowedMimeTypes = [
      //image files (for company logos)
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      //document files (for resumes and cover letters)
      'application/pdf',
      'application/msword', // .doc
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', //.docx
      'text/plain', //.txt (for cover letter text)
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      console.error(`Invalid file type: ${file.mimetype}`);
      return cb(
        new Error(
          'Invalid file type. Allowed types: PDF, DOC, DOCX, TXT, JPEG, PNG, GIF, WebP.',
        ),
      );
    }
    cb(null, true);
  },
});
