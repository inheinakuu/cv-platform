import { Request, Response } from 'express';
import * as uploadsService from './uploads.service';

export function getSignature(_req: Request, res: Response) {
  if (!uploadsService.isCloudinaryConfigured()) {
    // No Cloudinary account configured yet — the client falls back to a plain URL input.
    res.status(501).json({ stubbed: true });
    return;
  }
  res.json(uploadsService.createUploadSignature());
}
