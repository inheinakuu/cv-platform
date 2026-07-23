import { useEffect, useState } from 'react';
import { Form, Row, Col } from 'react-bootstrap';
import type { Attribute } from '../../api/attributes.api';
import type { AttributeValueInput, ProfileAttributeValue } from '../../api/pav.api';
import { upsertAttributeValue } from '../../api/pav.api';
import { AttributeValueInputControl } from '../../components/common/AttributeValueInputControl';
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

  function updateField(patch: Partial<AttributeValueInput>) {
    setDraft((prev) => ({ ...prev, ...patch }));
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
        <AttributeValueInputControl
          type={attribute.type}
          value={draft}
          dropdownOptions={attribute.dropdownOptions}
          onChange={updateField}
        />
      </Col>
    </Row>
  );
}
