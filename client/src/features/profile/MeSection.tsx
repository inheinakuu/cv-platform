import { useEffect, useState } from 'react';
import { Form } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchMyProfile, fetchProfileForUser, updateMyProfile, updateProfileForUser } from '../../api/profile.api';
import { ImageUploader } from '../../components/common/ImageUploader';
import { AutosaveStatusBadge } from '../../components/common/AutosaveStatusBadge';
import { useAutosave } from '../../hooks/useAutosave';

interface MeDraft {
  version: number;
  firstName: string;
  lastName: string;
  location: string;
  photoUrl: string;
}

interface MeSectionProps {
  // Set only when an Admin is editing another user's Me section (req #8).
  forUserId?: string;
}

export function MeSection({ forUserId }: MeSectionProps) {
  const { t } = useTranslation();
  const { data, refetch } = useQuery({
    queryKey: ['profile', forUserId ?? 'me'],
    queryFn: () => (forUserId ? fetchProfileForUser(forUserId) : fetchMyProfile()),
  });
  const [draft, setDraft] = useState<MeDraft | null>(null);

  // Loads the server's Profile into local editable state once, and again after a
  // 409 conflict forces a refetch — never overwrites in-progress local edits otherwise.
  useEffect(() => {
    if (data && (!draft || draft.version < data.version)) {
      setDraft({
        version: data.version,
        firstName: data.firstName,
        lastName: data.lastName,
        location: data.location ?? '',
        photoUrl: data.photoUrl ?? '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const status = useAutosave(
    draft,
    async (value) => {
      if (!value) return;
      const input = {
        version: value.version,
        firstName: value.firstName,
        lastName: value.lastName,
        location: value.location || undefined,
        photoUrl: value.photoUrl || undefined,
      };
      if (forUserId) await updateProfileForUser(forUserId, input);
      else await updateMyProfile(input);
      setDraft((prev) => (prev && prev.version === value.version ? { ...prev, version: prev.version + 1 } : prev));
    },
    { onConflict: () => refetch() },
  );

  if (!draft) return null;

  function updateField<K extends keyof MeDraft>(field: K, value: MeDraft[K]) {
    setDraft((prev) => (prev ? { ...prev, [field]: value } : prev));
  }

  return (
    <div>
      <h5 className="d-flex align-items-center">
        {t('profile.me')} <AutosaveStatusBadge status={status} />
      </h5>
      <Form.Group className="mb-3">
        <Form.Label>{t('auth.firstName')}</Form.Label>
        <Form.Control value={draft.firstName} onChange={(e) => updateField('firstName', e.target.value)} />
      </Form.Group>
      <Form.Group className="mb-3">
        <Form.Label>{t('auth.lastName')}</Form.Label>
        <Form.Control value={draft.lastName} onChange={(e) => updateField('lastName', e.target.value)} />
      </Form.Group>
      <Form.Group className="mb-3">
        <Form.Label>{t('profile.location')}</Form.Label>
        <Form.Control value={draft.location} onChange={(e) => updateField('location', e.target.value)} />
      </Form.Group>
      <Form.Group className="mb-3">
        <Form.Label>{t('profile.photo')}</Form.Label>
        <ImageUploader value={draft.photoUrl || null} onChange={(url) => updateField('photoUrl', url)} />
      </Form.Group>
    </div>
  );
}
