import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { CvAttributeRow } from '../../api/cv.api';
import { CvAttributeEditableCell } from './CvAttributeEditableCell';

function formatAttributeValue(value: unknown): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'object' && 'start' in (value as object)) {
    const period = value as { start: string | null; end: string | null };
    return `${period.start?.slice(0, 10) ?? '?'} — ${period.end?.slice(0, 10) ?? '?'}`;
  }
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}

interface CvAttributeTableRowProps {
  row: CvAttributeRow;
  cvId: string;
  isOwner: boolean;
}

// Three ways to render one attribute's value cell: editable in place (the
// owning candidate, non-built-in attribute — req: editing a CV attribute
// writes through to Profile), a read-only value + link to Profile (the
// owning candidate, built-in attribute — those share one Profile.version
// across four fields, so they're edited on the Me tab instead), or plain
// read-only text (a Recruiter/Admin viewer, always — req #19).
export function CvAttributeTableRow({ row, cvId, isOwner }: CvAttributeTableRowProps) {
  const { t } = useTranslation();

  return (
    <tr className={row.missing ? 'table-danger' : undefined}>
      <th style={{ width: '25%' }}>{row.name}</th>
      <td style={{ width: '50%' }}>
        {isOwner && !row.isBuiltIn && <CvAttributeEditableCell row={row} cvId={cvId} />}
        {isOwner && row.isBuiltIn && (
          <div className="d-flex align-items-center gap-2">
            <span>{formatAttributeValue(row.value)}</span>
            <Link to="/profile" className="small">
              {t('cv.editInProfile')}
            </Link>
          </div>
        )}
        {!isOwner && formatAttributeValue(row.value)}
      </td>
      <td className="text-muted small">
        {row.ruleResult === 'PASS' && <span className="text-success">rule met</span>}
        {row.ruleResult === 'FAIL' && <span className="text-danger">rule not met</span>}
      </td>
    </tr>
  );
}
