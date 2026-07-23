import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { copyPosition, deletePosition, fetchPositions } from '../../api/positions.api';
import { createCv } from '../../api/cv.api';
import { ApiRequestError } from '../../api/httpClient';
import { DataTable } from '../../components/common/DataTable';
import { Toolbar } from '../../components/common/Toolbar';
import { useAuth } from '../../auth/AuthContext';

export function PositionListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: positions } = useQuery({ queryKey: ['positions'], queryFn: fetchPositions });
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
        <h1>Positions</h1>
        {isRecruiter && <button className="btn btn-primary" onClick={() => navigate('/positions/new')}>New Position</button>}
      </div>

      <Toolbar
        hasSelection={!!selectedId}
        onView={() => navigate(`/positions/${selectedId}`)}
        onEdit={isRecruiter ? () => navigate(`/positions/${selectedId}/edit`) : undefined}
        onDelete={isRecruiter ? handleDelete : undefined}
        extra={
          <>
            {isRecruiter && (
              <button className="btn btn-sm btn-outline-secondary" disabled={!selectedId} onClick={handleCopy}>
                Copy
              </button>
            )}
            {isCandidate && (
              <button className="btn btn-sm btn-outline-primary" disabled={!selectedId} onClick={handleCreateCv}>
                Create CV
              </button>
            )}
          </>
        }
      />

      <DataTable
        columns={[
          { key: 'title', header: 'Title', render: (p) => p.title },
          { key: 'attributes', header: 'Attributes', render: (p) => p.attributes.length },
          { key: 'createdAt', header: 'Created', render: (p) => new Date(p.createdAt).toLocaleDateString() },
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
