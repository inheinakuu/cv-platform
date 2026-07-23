import { useState } from 'react';
import { Form, Image, Spinner } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import { requestUploadSignature, uploadImageToCloudinary } from '../../api/uploads.api';

interface ImageUploaderProps {
  value: string | null;
  onChange: (url: string) => void;
}

// Tries the real Cloudinary signed-upload flow; when Cloudinary isn't configured yet
// (server returns 501) this degrades to a plain URL field — same onChange contract either way.
export function ImageUploader({ value, onChange }: ImageUploaderProps) {
  const { data: signature, isLoading } = useQuery({
    queryKey: ['uploadSignature'],
    queryFn: requestUploadSignature,
    staleTime: 60_000,
  });
  const [uploading, setUploading] = useState(false);

  if (isLoading) return <Spinner size="sm" />;

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !signature) return;
    setUploading(true);
    try {
      onChange(await uploadImageToCloudinary(file, signature));
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="d-flex align-items-center gap-3">
      {value && <Image src={value} roundedCircle width={64} height={64} style={{ objectFit: 'cover' }} />}
      <div className="flex-grow-1">
        {signature ? (
          <Form.Control type="file" accept="image/*" onChange={handleFileChange} disabled={uploading} />
        ) : (
          <Form.Control
            type="url"
            placeholder="Paste an image URL (Cloudinary not configured yet)"
            defaultValue={value ?? ''}
            onBlur={(e) => e.target.value && onChange(e.target.value)}
          />
        )}
        {uploading && <Spinner size="sm" className="ms-2" />}
      </div>
    </div>
  );
}
