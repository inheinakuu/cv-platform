import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { deleteCv, fetchMyCvs } from '../../api/cv.api';
import { DataTable } from '../../components/common/DataTable';
import { Toolbar } from '../../components/common/Toolbar';

export function CvListPage() {
  const navigate = useNavigate();
  const { data: cvs, refetch } = useQuery({ queryKey: ['cvs'], queryFn: fetchMyCvs });
  const [selectedId, setSelectedId] = useState<string | null>(null);

  async function handleDelete() {
    if (!selectedId || !window.confirm('Delete this CV?')) return;
    await deleteCv(selectedId);
    setSelectedId(null);
    refetch();
  }

  return (
    <div>
      <h1>My CVs</h1>

      <Toolbar
        hasSelection={!!selectedId}
        onView={() => navigate(`/cv/${selectedId}`)}
        onDelete={handleDelete}
      />

      <DataTable
        columns={[
          { key: 'position', header: 'Position', render: (cv) => cv.position.title },
          { key: 'status', header: 'Status', render: (cv) => cv.status },
          { key: 'createdAt', header: 'Created', render: (cv) => new Date(cv.createdAt).toLocaleDateString() },
        ]}
        rows={cvs ?? []}
        getRowId={(cv) => cv.id}
        selectedId={selectedId}
        onSelectRow={setSelectedId}
        emptyMessage="No CVs yet — create one from the Positions page."
      />
    </div>
  );
}
