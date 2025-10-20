import { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';

interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

export class UploadController {
  public async uploadFile(req: Request, res: Response): Promise<void> {
    try {
      const mReq = req as MulterRequest;
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      if (!mReq.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
      }

      const userUploadDir = path.join(__dirname, '../../uploads', userId);
      if (!fs.existsSync(userUploadDir)) {
        fs.mkdirSync(userUploadDir, { recursive: true });
      }

      const newFilename = `${Date.now()}-${mReq.file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_')}`;
      const newPath = path.join(userUploadDir, newFilename);

      fs.renameSync(mReq.file.path, newPath);

      console.log(
        `File uploaded successfully: ${mReq.file.originalname} -> ${newFilename}`,
      );

      res.status(200).json({
        filename: newFilename,
        path: `/uploads/${userId}/${newFilename}`,
      });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ errors: [error] });
    }
  }
}
