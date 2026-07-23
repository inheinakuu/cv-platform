import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Image, Table } from 'react-bootstrap';
import { fetchCvView } from '../../api/cv.api';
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
  const { id } = useParams();
  const { data: cv } = useQuery({ queryKey: ['cv-view', id], queryFn: () => fetchCvView(id!), enabled: !!id });

  if (!cv) return null;

  return (
    <div>
      <div className="d-flex align-items-center gap-3 mb-4">
        {cv.candidatePhotoUrl && <Image src={cv.candidatePhotoUrl} roundedCircle width={80} height={80} style={{ objectFit: 'cover' }} />}
        <div>
          <h1 className="mb-0">{cv.candidateName}</h1>
          <p className="text-muted mb-0">{cv.candidateLocation}</p>
          <p className="text-muted">Applying for: {cv.positionTitle}</p>
        </div>
      </div>

      <h5>Attributes</h5>
      <Table>
        <tbody>
          {cv.attributes.map((row) => (
            <tr key={row.attributeId} className={row.missing ? 'table-danger' : undefined}>
              <th style={{ width: '30%' }}>{row.name}</th>
              <td>{formatAttributeValue(row.value)}</td>
            </tr>
          ))}
        </tbody>
      </Table>

      <h5>Projects</h5>
      {cv.projects.map((project) => (
        <div key={project.id} className="mb-3">
          <h6>{project.name}</h6>
          <MarkdownViewer>{project.description}</MarkdownViewer>
          <div className="text-muted small">{project.tags.map((t) => t.tag.name).join(', ')}</div>
        </div>
      ))}
    </div>
  );
}
