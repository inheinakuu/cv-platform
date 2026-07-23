import { ButtonToolbar, Button } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';

interface ToolbarProps {
  hasSelection: boolean;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  extra?: React.ReactNode;
}

// Actions operate on the current DataTable selection, not per-row buttons (req #40).
export function Toolbar({ hasSelection, onView, onEdit, onDelete, extra }: ToolbarProps) {
  const { t } = useTranslation();
  return (
    <ButtonToolbar className="mb-2 gap-2">
      {extra}
      {onView && (
        <Button size="sm" variant="outline-secondary" disabled={!hasSelection} onClick={onView}>
          {t('common.view')}
        </Button>
      )}
      {onEdit && (
        <Button size="sm" variant="outline-secondary" disabled={!hasSelection} onClick={onEdit}>
          {t('common.edit')}
        </Button>
      )}
      {onDelete && (
        <Button size="sm" variant="outline-danger" disabled={!hasSelection} onClick={onDelete}>
          {t('common.delete')}
        </Button>
      )}
    </ButtonToolbar>
  );
}
