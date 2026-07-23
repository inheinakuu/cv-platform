import { useEffect, useState } from 'react';
import { Form, Row, Col } from 'react-bootstrap';
import type { Attribute } from '../../api/attributes.api';
import type { AttributeValueInput, ProfileAttributeValue } from '../../api/pav.api';
import { upsertAttributeValue } from '../../api/pav.api';
import { MarkdownEditor } from '../../components/common/MarkdownEditor';
import { ImageUploader } from '../../components/common/ImageUploader';
import { AutosaveStatusBadge } from '../../components/common/AutosaveStatusBadge';
import { useAutosave } from '../../hooks/useAutosave';

interface AttributeValueRowProps {
  attribute: Attribute;
  existingValue?: ProfileAttributeValue;
  onConflict: () => void;
  // Set only when an Admin is editing another user's values (req #8) — undefined means "mine".
  forUserId?: string;
}

function toDraft(existingValue: ProfileAttributeValue | undefined): AttributeValueInput {
  if (!existingValue) return { version: 0 };
  return {
    version: existingValue.version,
    valueString: existingValue.valueString ?? undefined,
    valueNumber: existingValue.valueNumber ?? undefined,
    valueBoolean: existingValue.valueBoolean ?? undefined,
    valueDate: existingValue.valueDate ?? undefined,
    valueDateStart: existingValue.valueDateStart ?? undefined,
    valueDateEnd: existingValue.valueDateEnd ?? undefined,
    valueDropdownOptionId: existingValue.valueDropdownOptionId ?? undefined,
  };
}

// One attribute value, autosaved independently of every other one — a candidate
// changing "English" here is exactly what makes every CV referencing it update (req #17).
export function AttributeValueRow({ attribute, existingValue, onConflict, forUserId }: AttributeValueRowProps) {
  const [draft, setDraft] = useState(() => toDraft(existingValue));

  useEffect(() => {
    if (existingValue && existingValue.version > (draft.version ?? 0)) {
      setDraft(toDraft(existingValue));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existingValue]);

  const status = useAutosave(
    draft,
    async (value) => {
      await upsertAttributeValue(attribute.id, value, forUserId);
      setDraft((prev) => (prev.version === value.version ? { ...prev, version: prev.version + 1 } : prev));
    },
    { onConflict },
  );

  function updateField<K extends keyof AttributeValueInput>(field: K, fieldValue: AttributeValueInput[K]) {
    setDraft((prev) => ({ ...prev, [field]: fieldValue }));
  }

  const isMissing =
    draft.valueString == null &&
    draft.valueNumber == null &&
    draft.valueBoolean == null &&
    draft.valueDate == null &&
    draft.valueDateStart == null &&
    draft.valueDropdownOptionId == null;

  return (
    <Row className="mb-3 align-items-start">
      <Col md={3}>
        <Form.Label className={isMissing ? 'text-danger' : ''}>{attribute.name}</Form.Label>
        <AutosaveStatusBadge status={status} />
      </Col>
      <Col md={9}>
        {attribute.type === 'STRING' && (
          <Form.Control value={draft.valueString ?? ''} onChange={(e) => updateField('valueString', e.target.value)} />
        )}
        {attribute.type === 'MARKDOWN' && (
          <MarkdownEditor value={draft.valueString ?? ''} onChange={(v) => updateField('valueString', v)} rows={3} />
        )}
        {attribute.type === 'IMAGE' && (
          <ImageUploader value={draft.valueString ?? null} onChange={(url) => updateField('valueString', url)} />
        )}
        {attribute.type === 'NUMBER' && (
          <Form.Control
            type="number"
            value={draft.valueNumber ?? ''}
            onChange={(e) => updateField('valueNumber', e.target.value === '' ? undefined : Number(e.target.value))}
          />
        )}
        {attribute.type === 'BOOLEAN' && (
          <Form.Check
            type="checkbox"
            checked={draft.valueBoolean ?? false}
            onChange={(e) => updateField('valueBoolean', e.target.checked)}
          />
        )}
        {attribute.type === 'DATE' && (
          <Form.Control
            type="date"
            value={draft.valueDate?.slice(0, 10) ?? ''}
            onChange={(e) => updateField('valueDate', e.target.value)}
          />
        )}
        {attribute.type === 'PERIOD' && (
          <div className="d-flex gap-2">
            <Form.Control
              type="date"
              value={draft.valueDateStart?.slice(0, 10) ?? ''}
              onChange={(e) => updateField('valueDateStart', e.target.value)}
            />
            <Form.Control
              type="date"
              value={draft.valueDateEnd?.slice(0, 10) ?? ''}
              onChange={(e) => updateField('valueDateEnd', e.target.value)}
            />
          </div>
        )}
        {attribute.type === 'DROPDOWN' && (
          <Form.Select
            value={draft.valueDropdownOptionId ?? ''}
            onChange={(e) => updateField('valueDropdownOptionId', e.target.value || undefined)}
          >
            <option value="">-- choose --</option>
            {attribute.dropdownOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </Form.Select>
        )}
      </Col>
    </Row>
  );
}
