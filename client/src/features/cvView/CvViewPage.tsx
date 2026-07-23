import { useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Badge, Button, Image, Table } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { fetchCvView } from '../../api/cv.api';
import { likeCv, unlikeCv } from '../../api/likes.api';
import { MarkdownViewer } from '../../components/common/MarkdownViewer';

function formatAttributeValue(value: unknown): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'object' && 'start' in (value as object)) {
    const period = value as { start: string | null; end: string | null };
    return `${period.start?.slice(0, 10) ?? '?'} — ${period.end?.slice(0, 10) ?? '?'}`;
  }
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}

// Renders exactly what the server generated — nothing here is ever saved back;
// re-opening this page always shows the candidate's current data (req #17).
export function CvViewPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const { data: cv } = useQuery({ queryKey: ['cv-view', id], queryFn: () => fetchCvView(id!), enabled: !!id });

  const likeMutation = useMutation({
    mutationFn: () => (cv?.likedByMe ? unlikeCv(id!) : likeCv(id!)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cv-view', id] }),
  });

  if (!cv) return null;

  // likeCount/likedByMe are only present for a Recruiter/Admin viewer — the
  // server omits them entirely for a candidate viewing their own CV (req #19/#21).
  const canLike = cv.likeCount !== undefined;

  return (
    <div>
      <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
        {cv.candidatePhotoUrl && <Image src={cv.candidatePhotoUrl} roundedCircle width={80} height={80} style={{ objectFit: 'cover' }} />}
        <div className="flex-grow-1">
          <h1 className="mb-0">{cv.candidateName}</h1>
          <p className="text-muted mb-0">{cv.candidateLocation}</p>
          <p className="text-muted">Applying for: {cv.positionTitle}</p>
        </div>
        <div className="text-end">
          <Badge bg={cv.qualifies ? 'success' : 'danger'} className="mb-2 d-block">
            {cv.qualifies ? t('cv.meetsRequirements') : t('cv.doesNotMeetRequirements')}
          </Badge>
          {canLike && (
            <Button
              size="sm"
              variant={cv.likedByMe ? 'primary' : 'outline-primary'}
              onClick={() => likeMutation.mutate()}
              disabled={likeMutation.isPending}
            >
              {cv.likedByMe ? `★ ${t('cv.liked')}` : `☆ ${t('cv.like')}`} ({cv.likeCount})
            </Button>
          )}
        </div>
      </div>

      <h5>{t('cv.attributes')}</h5>
      <Table responsive>
        <tbody>
          {cv.attributes.map((row) => (
            <tr key={row.attributeId} className={row.missing ? 'table-danger' : undefined}>
              <th style={{ width: '30%' }}>{row.name}</th>
              <td>{formatAttributeValue(row.value)}</td>
              <td className="text-muted small">
                {row.ruleResult === 'PASS' && <span className="text-success">rule met</span>}
                {row.ruleResult === 'FAIL' && <span className="text-danger">rule not met</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <h5>{t('cv.projects')}</h5>
      {cv.projects.map((project) => (
        <div key={project.id} className="mb-3">
          <h6>{project.name}</h6>
          <MarkdownViewer>{project.description}</MarkdownViewer>
          <div className="text-muted small">{project.tags.map((tag) => tag.tag.name).join(', ')}</div>
        </div>
      ))}
    </div>
  );
}
