import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { CvAttributeRow } from '../../api/cv.api';
import { upsertAttributeValue } from '../../api/pav.api';
import type { AttributeValueInput } from '../../api/pav.api';
import { AttributeValueInputControl } from '../../components/common/AttributeValueInputControl';
import { AutosaveStatusBadge } from '../../components/common/AutosaveStatusBadge';
import { useAutosave } from '../../hooks/useAutosave';

function toDraft(row: CvAttributeRow): AttributeValueInput {
  if (!row.raw) return { version: row.version };
  return {
    version: row.version,
    valueString: row.raw.valueString ?? undefined,
    valueNumber: row.raw.valueNumber ?? undefined,
    valueBoolean: row.raw.valueBoolean ?? undefined,
    valueDate: row.raw.valueDate ?? undefined,
    valueDateStart: row.raw.valueDateStart ?? undefined,
    valueDateEnd: row.raw.valueDateEnd ?? undefined,
    valueDropdownOptionId: row.raw.valueDropdownOptionId ?? undefined,
  };
}

// Editing an attribute here writes straight to the same ProfileAttributeValue
// row the Info tab edits (req: "editing an attribute in a CV modifies the
// original profile value") — there is no CV-local copy to diverge from.
export function CvAttributeEditableCell({ row, cvId }: { row: CvAttributeRow; cvId: string }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<AttributeValueInput>(() => toDraft(row));

  const status = useAutosave(
    draft,
    async (value) => {
      await upsertAttributeValue(row.attributeId, value);
      setDraft((prev) => (prev.version === value.version ? { ...prev, version: prev.version + 1 } : prev));
    },
    { onConflict: () => queryClient.invalidateQueries({ queryKey: ['cv-view', cvId] }) },
  );

  function updateField(patch: Partial<AttributeValueInput>) {
    setDraft((prev) => ({ ...prev, ...patch }));
  }

  return (
    <div className="d-flex align-items-center gap-2">
      <div className="flex-grow-1">
        <AttributeValueInputControl type={row.type} value={draft} dropdownOptions={row.dropdownOptions} onChange={updateField} />
      </div>
      <AutosaveStatusBadge status={status} />
    </div>
  );
}
