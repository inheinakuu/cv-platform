import { Badge, Button, Image } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import type { CvView } from '../../api/cv.api';

interface CvHeaderProps {
  cv: CvView;
  isOwner: boolean;
  onToggleLike: () => void;
  likePending: boolean;
  onPublish: () => void;
  publishPending: boolean;
}

// Photo/name/status at a glance, plus the two actions that only make sense
// here: Like (Recruiter/Admin, req #21) and Publish (owning candidate, req:
// only once every attribute is filled — see the disabled title below).
export function CvHeader({ cv, isOwner, onToggleLike, likePending, onPublish, publishPending }: CvHeaderProps) {
  const { t } = useTranslation();
  // likeCount is only present for a Recruiter/Admin viewer — the server omits
  // it entirely for a candidate viewing their own CV (req #19/#21).
  const canLike = cv.likeCount !== undefined;
  const canPublish = isOwner && cv.status === 'DRAFT';
  const hasMissing = cv.attributes.some((row) => row.missing);

  return (
    <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
      {cv.candidatePhotoUrl && <Image src={cv.candidatePhotoUrl} roundedCircle width={80} height={80} style={{ objectFit: 'cover' }} />}
      <div className="flex-grow-1">
        <h1 className="mb-0">{cv.candidateName}</h1>
        <p className="text-muted mb-0">{cv.candidateLocation}</p>
        <p className="text-muted">Applying for: {cv.positionTitle}</p>
      </div>
      <div className="text-end">
        <Badge bg={cv.status === 'SUBMITTED' ? 'primary' : 'secondary'} className="mb-2 d-block">
          {cv.status}
        </Badge>
        <Badge bg={cv.qualifies ? 'success' : 'danger'} className="mb-2 d-block">
          {cv.qualifies ? t('cv.meetsRequirements') : t('cv.doesNotMeetRequirements')}
        </Badge>
        {canLike && (
          <Button size="sm" variant={cv.likedByMe ? 'primary' : 'outline-primary'} onClick={onToggleLike} disabled={likePending}>
            {cv.likedByMe ? `★ ${t('cv.liked')}` : `☆ ${t('cv.like')}`} ({cv.likeCount})
          </Button>
        )}
        {canPublish && (
          <Button
            size="sm"
            variant="success"
            onClick={onPublish}
            disabled={hasMissing || publishPending}
            title={hasMissing ? 'Fill in every attribute before publishing' : undefined}
          >
            {t('cv.publish')}
          </Button>
        )}
      </div>
    </div>
  );
}
