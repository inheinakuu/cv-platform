import { useState } from 'react';
import { Form, Button } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchAttributes } from '../../api/attributes.api';
import type { Attribute } from '../../api/attributes.api';
import { fetchAttributeValuesForUser, fetchMyAttributeValues } from '../../api/pav.api';

import { AttributeValueRow } from './AttributeValueRow';

interface InfoSectionProps {
  // Set only when an Admin is editing another user's Info section (req #8).
  forUserId?: string;
}

export function InfoSection({ forUserId }: InfoSectionProps) {
  const { t } = useTranslation();
  const { data: existingValues, refetch } = useQuery({
    queryKey: ['pav', forUserId ?? 'me'],
    queryFn: () => (forUserId ? fetchAttributeValuesForUser(forUserId) : fetchMyAttributeValues()),
  });
  const { data: allAttributes } = useQuery({ queryKey: ['attributes'], queryFn: () => fetchAttributes() });
  const [pendingAttributes, setPendingAttributes] = useState<Attribute[]>([]);
  const [pickerValue, setPickerValue] = useState('');

  const chosenIds = new Set([...(existingValues ?? []).map((v) => v.attributeId), ...pendingAttributes.map((a) => a.id)]);
  // Built-ins (First/Last Name, Location, Photo) live in the Me section, not
  // here — they're Attributes so a Position can reference them, but they're
  // not something a candidate selects into their own Info list.
  const availableToAdd = (allAttributes ?? []).filter((a) => !chosenIds.has(a.id) && !a.isBuiltIn);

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
      <h5>{t('profile.info')}</h5>
      {rows.map(({ attribute, existingValue }) => (
        <AttributeValueRow
          key={attribute.id}
          attribute={attribute}
          existingValue={existingValue}
          onConflict={refetch}
          forUserId={forUserId}
        />
      ))}

      <div className="d-flex gap-2 mt-3">
        <Form.Select value={pickerValue} onChange={(e) => setPickerValue(e.target.value)}>
          <option value="">-- {t('profile.addAttribute')} --</option>
          {availableToAdd.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name} ({a.category.name})
            </option>
          ))}
        </Form.Select>
        <Button variant="outline-primary" disabled={!pickerValue} onClick={handleAdd}>
          {t('profile.addAttribute')}
        </Button>
      </div>
    </div>
  );
}
