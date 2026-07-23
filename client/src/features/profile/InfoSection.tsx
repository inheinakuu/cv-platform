import { useState } from 'react';
import { Form, Button } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import { fetchAttributes } from '../../api/attributes.api';
import type { Attribute } from '../../api/attributes.api';
import { fetchMyAttributeValues } from '../../api/pav.api';
import { AttributeValueRow } from './AttributeValueRow';

export function InfoSection() {
  const { data: existingValues, refetch } = useQuery({ queryKey: ['pav'], queryFn: fetchMyAttributeValues });
  const { data: allAttributes } = useQuery({ queryKey: ['attributes'], queryFn: () => fetchAttributes() });
  const [pendingAttributes, setPendingAttributes] = useState<Attribute[]>([]);
  const [pickerValue, setPickerValue] = useState('');

  const chosenIds = new Set([...(existingValues ?? []).map((v) => v.attributeId), ...pendingAttributes.map((a) => a.id)]);
  const availableToAdd = (allAttributes ?? []).filter((a) => !chosenIds.has(a.id));

  const rows = [
    ...(existingValues ?? []).map((v) => ({ attribute: v.attribute, existingValue: v })),
    ...pendingAttributes
      .filter((a) => !(existingValues ?? []).some((v) => v.attributeId === a.id))
      .map((a) => ({ attribute: a, existingValue: undefined })),
  ];

  function handleAdd() {
    const attribute = availableToAdd.find((a) => a.id === pickerValue);
    if (!attribute) return;
    setPendingAttributes((prev) => [...prev, attribute]);
    setPickerValue('');
  }

  return (
    <div>
      <h5>Info</h5>
      {rows.map(({ attribute, existingValue }) => (
        <AttributeValueRow key={attribute.id} attribute={attribute} existingValue={existingValue} onConflict={refetch} />
      ))}

      <div className="d-flex gap-2 mt-3">
        <Form.Select value={pickerValue} onChange={(e) => setPickerValue(e.target.value)}>
          <option value="">-- add an attribute --</option>
          {availableToAdd.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name} ({a.category.name})
            </option>
          ))}
        </Form.Select>
        <Button variant="outline-primary" disabled={!pickerValue} onClick={handleAdd}>
          Add
        </Button>
      </div>
    </div>
  );
}
