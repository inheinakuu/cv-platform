import { httpClient, ApiRequestError } from './httpClient';

interface UploadSignature {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
}

// Returns a signed-upload payload, or null when Cloudinary isn't configured yet
// (server replies 501) — callers fall back to a plain URL input in that case.
export async function requestUploadSignature(): Promise<UploadSignature | null> {
  try {
    return await httpClient.post<UploadSignature>('/uploads/signature');
  } catch (err) {
    if (err instanceof ApiRequestError && err.status === 501) return null;
    throw err;
  }
}

export async function uploadImageToCloudinary(file: File, signature: UploadSignature): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', signature.apiKey);
  formData.append('timestamp', String(signature.timestamp));
  formData.append('signature', signature.signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) throw new Error('Image upload failed');

  const body = await res.json();
  return body.secure_url as string;
}
