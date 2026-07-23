import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchPosition } from '../../api/positions.api';
import { fetchCvsForPosition } from '../../api/cv.api';
import { MarkdownViewer } from '../../components/common/MarkdownViewer';
import { DataTable } from '../../components/common/DataTable';
import { Toolbar } from '../../components/common/Toolbar';
import { DiscussionPanel } from '../discussions/DiscussionPanel';
import { useAuth } from '../../auth/AuthContext';

export function PositionDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const { user } = useAuth();
  const isStaff = user?.role === 'RECRUITER' || user?.role === 'ADMIN';

  const { data: position } = useQuery({
    queryKey: ['position', id],
    queryFn: () => fetchPosition(id!),
    enabled: !!id,
  });

  if (!position || !id) return null;

  return (
    <div>
      <h1>{position.title}</h1>
      <MarkdownViewer>{position.description}</MarkdownViewer>

      <h5 className="mt-4">{t('positions.requiredAttributes')}</h5>
      <ul>
        {position.attributes.map((link) => (
          <li key={link.attributeId}>
            {link.attribute.name}
            {link.operator && ` (${link.operator} ${link.compareValue})`}
          </li>
        ))}
      </ul>

      {isStaff && <ApplicantsTable positionId={id} />}

      <hr className="my-4" />
      <DiscussionPanel positionId={id} />
    </div>
  );
}

function ApplicantsTable({ positionId }: { positionId: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: cvs } = useQuery({
    queryKey: ['position-cvs', positionId],
    queryFn: () => fetchCvsForPosition(positionId),
  });

  return (
    <div className="mt-4">
      <h5>{t('positions.applicants')}</h5>
      <Toolbar hasSelection={!!selectedId} onView={() => navigate(`/cv/${selectedId}`)} />
      <DataTable
        columns={[
          {
            key: 'candidate',
            header: t('positions.candidate'),
            render: (cv) => (cv.candidate.profile ? `${cv.candidate.profile.firstName} ${cv.candidate.profile.lastName}` : '—'),
          },
          { key: 'status', header: t('common.status'), render: (cv) => cv.status },
          { key: 'likes', header: t('positions.likes'), render: (cv) => cv.likes.length },
          {
            key: 'likedByMe',
            header: t('positions.likedByMe'),
            render: (cv) => (cv.likes.some((like) => like.recruiterId === user?.id) ? 'Yes' : ''),
          },
          { key: 'createdAt', header: t('positions.applied'), render: (cv) => new Date(cv.createdAt).toLocaleDateString() },
        ]}
        rows={cvs ?? []}
        getRowId={(cv) => cv.id}
        selectedId={selectedId}
        onSelectRow={setSelectedId}
        emptyMessage="No candidates have applied yet."
      />
    </div>
  );
}
