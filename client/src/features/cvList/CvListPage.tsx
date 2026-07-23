import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { deleteCv, fetchMyCvs } from '../../api/cv.api';
import { DataTable } from '../../components/common/DataTable';
import { Toolbar } from '../../components/common/Toolbar';

export function CvListPage() {
  const { t } = useTranslation();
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
      <h1>{t('nav.myCvs')}</h1>

      <Toolbar
        hasSelection={!!selectedId}
        onView={() => navigate(`/cv/${selectedId}`)}
        onDelete={handleDelete}
      />

      <DataTable
        columns={[
          { key: 'position', header: t('positions.title'), render: (cv) => cv.position.title },
          { key: 'status', header: t('common.status'), render: (cv) => cv.status },
          { key: 'createdAt', header: t('common.createdAt'), render: (cv) => new Date(cv.createdAt).toLocaleDateString() },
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
