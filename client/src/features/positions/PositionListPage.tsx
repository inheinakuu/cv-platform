import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { copyPosition, deletePosition, fetchPositions } from '../../api/positions.api';
import { createCv } from '../../api/cv.api';
import { ApiRequestError } from '../../api/httpClient';
import { DataTable } from '../../components/common/DataTable';
import { Toolbar } from '../../components/common/Toolbar';
import { useAuth } from '../../auth/AuthContext';

export function PositionListPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const tagId = searchParams.get('tag') ?? undefined;
  const { data: positions } = useQuery({
    queryKey: ['positions', tagId ?? null],
    queryFn: () => fetchPositions(tagId),
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const isRecruiter = user?.role === 'RECRUITER' || user?.role === 'ADMIN';
  const isCandidate = user?.role === 'CANDIDATE';

  async function handleCreateCv() {
    if (!selectedId) return;
    try {
      const cv = await createCv(selectedId);
      navigate(`/cv/${cv.id}`);
    } catch (err) {
      if (err instanceof ApiRequestError) window.alert(err.message);
    }
  }

  async function handleCopy() {
    if (!selectedId) return;
    const copy = await copyPosition(selectedId);
    await queryClient.invalidateQueries({ queryKey: ['positions'] });
    navigate(`/positions/${copy.id}/edit`);
  }

  async function handleDelete() {
    if (!selectedId) return;
    if (!window.confirm('Delete this position? This also deletes its CVs and discussion.')) return;
    await deletePosition(selectedId);
    setSelectedId(null);
    await queryClient.invalidateQueries({ queryKey: ['positions'] });
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1>{t('positions.title')}</h1>
        {isRecruiter && (
          <button className="btn btn-primary" onClick={() => navigate('/positions/new')}>
            {t('positions.newPosition')}
          </button>
        )}
      </div>

      {tagId && (
        <div className="alert alert-secondary d-flex justify-content-between align-items-center py-2">
          <span>{t('positions.filteredByTag')}</span>
          <button className="btn btn-sm btn-outline-secondary" onClick={() => setSearchParams({})}>
            {t('positions.clearFilter')}
          </button>
        </div>
      )}

      <Toolbar
        hasSelection={!!selectedId}
        onView={() => navigate(`/positions/${selectedId}`)}
        onEdit={isRecruiter ? () => navigate(`/positions/${selectedId}/edit`) : undefined}
        onDelete={isRecruiter ? handleDelete : undefined}
        extra={
          <>
            {isRecruiter && (
              <button className="btn btn-sm btn-outline-secondary" disabled={!selectedId} onClick={handleCopy}>
                {t('common.copy')}
              </button>
            )}
            {isCandidate && (
              <button className="btn btn-sm btn-outline-primary" disabled={!selectedId} onClick={handleCreateCv}>
                {t('positions.createCv')}
              </button>
            )}
          </>
        }
      />

      <DataTable
        columns={[
          { key: 'title', header: t('common.name'), render: (p) => p.title },
          { key: 'attributes', header: t('positions.requiredAttributes'), render: (p) => p.attributes.length },
          { key: 'createdAt', header: t('common.createdAt'), render: (p) => new Date(p.createdAt).toLocaleDateString() },
        ]}
        rows={positions ?? []}
        getRowId={(p) => p.id}
        selectedId={selectedId}
        onSelectRow={setSelectedId}
        emptyMessage="No positions yet."
      />
    </div>
  );
}
