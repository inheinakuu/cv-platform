import crypto from 'crypto';
import { env } from '../../config/env';

export interface UploadSignature {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET);
}

// Cloudinary's signed-upload scheme: sign every param except file/api_key/cloud_name/resource_type,
// sorted alphabetically as `key=value&key=value`, secret appended, SHA-1 hex digest.
// We only sign `timestamp`, so the client can't smuggle in extra params the server didn't intend.
export function createUploadSignature(): UploadSignature {
  const timestamp = Math.round(Date.now() / 1000);
  const signature = crypto
    .createHash('sha1')
    .update(`timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`)
    .digest('hex');

  return { cloudName: env.CLOUDINARY_CLOUD_NAME!, apiKey: env.CLOUDINARY_API_KEY!, timestamp, signature };
}
