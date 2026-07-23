import { Form } from 'react-bootstrap';
import type { AttributeType, DropdownOption } from '../../api/attributes.api';
import { MarkdownEditor } from './MarkdownEditor';
import { ImageUploader } from './ImageUploader';

// The one shape every attribute value editor reads/writes, regardless of
// which endpoint ends up persisting it (own attribute value, admin surrogate,
// or eventually — Profile fields for built-ins).
export interface EditableAttributeValue {
  valueString?: string;
  valueNumber?: number;
  valueBoolean?: boolean;
  valueDate?: string;
  valueDateStart?: string;
  valueDateEnd?: string;
  valueDropdownOptionId?: string;
}

interface AttributeValueInputControlProps {
  type: AttributeType;
  value: EditableAttributeValue;
  dropdownOptions: DropdownOption[];
  onChange: (patch: Partial<EditableAttributeValue>) => void;
}

// The per-type input switch, shared by the Info section's AttributeValueRow
// and the CV view's in-place editor — one place to add a 9th type later.
// Takes a patch object rather than a generic (field, value) pair — simpler to
// call and sidesteps TS's limits on assigning one generic function to another.
export function AttributeValueInputControl({ type, value, dropdownOptions, onChange }: AttributeValueInputControlProps) {
  switch (type) {
    case 'STRING':
      return <Form.Control value={value.valueString ?? ''} onChange={(e) => onChange({ valueString: e.target.value })} />;
    case 'MARKDOWN':
      return <MarkdownEditor value={value.valueString ?? ''} onChange={(v) => onChange({ valueString: v })} rows={3} />;
    case 'IMAGE':
      return <ImageUploader value={value.valueString ?? null} onChange={(url) => onChange({ valueString: url })} />;
    case 'NUMBER':
      return (
        <Form.Control
          type="number"
          value={value.valueNumber ?? ''}
          onChange={(e) => onChange({ valueNumber: e.target.value === '' ? undefined : Number(e.target.value) })}
        />
      );
    case 'BOOLEAN':
      return (
        <Form.Check
          type="checkbox"
          checked={value.valueBoolean ?? false}
          onChange={(e) => onChange({ valueBoolean: e.target.checked })}
        />
      );
    case 'DATE':
      return (
        <Form.Control
          type="date"
          value={value.valueDate?.slice(0, 10) ?? ''}
          onChange={(e) => onChange({ valueDate: e.target.value })}
        />
      );
    case 'PERIOD':
      return (
        <div className="d-flex gap-2">
          <Form.Control
            type="date"
            value={value.valueDateStart?.slice(0, 10) ?? ''}
            onChange={(e) => onChange({ valueDateStart: e.target.value })}
          />
          <Form.Control
            type="date"
            value={value.valueDateEnd?.slice(0, 10) ?? ''}
            onChange={(e) => onChange({ valueDateEnd: e.target.value })}
          />
        </div>
      );
    case 'DROPDOWN':
      return (
        <Form.Select
          value={value.valueDropdownOptionId ?? ''}
          onChange={(e) => onChange({ valueDropdownOptionId: e.target.value || undefined })}
        >
          <option value="">-- choose --</option>
          {dropdownOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </Form.Select>
      );
    default:
      return null;
  }
}
