import { useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Table } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { fetchCvView, publishCv } from '../../api/cv.api';
import { likeCv, unlikeCv } from '../../api/likes.api';
import { MarkdownViewer } from '../../components/common/MarkdownViewer';
import { useAuth } from '../../auth/AuthContext';
import { CvHeader } from './CvHeader';
import { CvAttributeTableRow } from './CvAttributeTableRow';

// Renders exactly what the server generated — nothing is cached here, so
// re-opening this page always shows the candidate's current data (req #17).
// The owning candidate can edit non-built-in attributes in place (writes
// straight through to the same ProfileAttributeValue the Info tab edits);
// Recruiters/Admins always see the fully rendered, read-only version (req #19).
export function CvViewPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: cv } = useQuery({ queryKey: ['cv-view', id], queryFn: () => fetchCvView(id!), enabled: !!id });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['cv-view', id] });
  const likeMutation = useMutation({ mutationFn: () => (cv?.likedByMe ? unlikeCv(id!) : likeCv(id!)), onSuccess: invalidate });
  const publishMutation = useMutation({ mutationFn: () => publishCv(id!), onSuccess: invalidate });

  if (!cv) return null;

  // If the caller is a CANDIDATE at all, getCvForViewer guarantees it's their
  // own CV — Recruiters/Admins never reach here with role CANDIDATE.
  const isOwner = user?.role === 'CANDIDATE';

  return (
    <div>
      <CvHeader
        cv={cv}
        isOwner={isOwner}
        onToggleLike={() => likeMutation.mutate()}
        likePending={likeMutation.isPending}
        onPublish={() => publishMutation.mutate()}
        publishPending={publishMutation.isPending}
      />

      <h5>{t('cv.attributes')}</h5>
      <Table responsive>
        <tbody>
          {cv.attributes.map((row) => (
            <CvAttributeTableRow key={row.attributeId} row={row} cvId={cv.cvId} isOwner={isOwner} />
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
