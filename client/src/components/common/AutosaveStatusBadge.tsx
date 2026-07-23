import { Badge } from 'react-bootstrap';
import type { AutosaveStatus } from '../../hooks/useAutosave';

const LABEL: Record<AutosaveStatus, string> = {
  idle: '',
  saving: 'Saving...',
  saved: 'Saved',
  conflict: 'Changed elsewhere — reloaded',
};

const VARIANT: Record<AutosaveStatus, string> = {
  idle: 'secondary',
  saving: 'secondary',
  saved: 'success',
  conflict: 'danger',
};

export function AutosaveStatusBadge({ status }: { status: AutosaveStatus }) {
  if (status === 'idle') return null;
  return (
    <Badge bg={VARIANT[status]} className="ms-2">
      {LABEL[status]}
    </Badge>
  );
}
