import { useEffect, useState } from 'react';
import { Modal, Form, Button, Badge } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import { fetchCategories } from '../../api/categories.api';
import { createAttribute, updateAttribute } from '../../api/attributes.api';
import type { Attribute, AttributeType } from '../../api/attributes.api';

const ATTRIBUTE_TYPES: AttributeType[] = [
  'STRING', 'MARKDOWN', 'IMAGE', 'NUMBER', 'DATE', 'PERIOD', 'BOOLEAN', 'DROPDOWN',
];

interface AttributeFormModalProps {
  show: boolean;
  onClose: () => void;
  onSaved: () => void;
  editing?: Attribute;
}

export function AttributeFormModal({ show, onClose, onSaved, editing }: AttributeFormModalProps) {
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: fetchCategories });
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<AttributeType>('STRING');
  const [categoryId, setCategoryId] = useState('');
  const [dropdownOptionsText, setDropdownOptionsText] = useState('');

  useEffect(() => {
    if (editing) {
      setName(editing.name);
      setDescription(editing.description ?? '');
      setType(editing.type);
      setCategoryId(editing.categoryId);
    } else {
      setName('');
      setDescription('');
      setType('STRING');
      setCategoryId('');
      setDropdownOptionsText('');
    }
  }, [editing, show]);

  async function handleSave() {
    if (editing) {
      await updateAttribute(editing.id, { version: editing.version, name, description, categoryId });
    } else {
      await createAttribute({
        name,
        description: description || undefined,
        type,
        categoryId,
        dropdownOptions:
          type === 'DROPDOWN' ? dropdownOptionsText.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
      });
    }
    onSaved();
  }

  return (
    <Modal show={show} onHide={onClose}>
      <Modal.Header closeButton>
        <Modal.Title>
          {editing ? 'Edit attribute' : 'New attribute'}{' '}
          {editing?.isBuiltIn && <Badge bg="secondary">Built-in</Badge>}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form.Group className="mb-3">
          <Form.Label>Name</Form.Label>
          <Form.Control value={name} onChange={(e) => setName(e.target.value)} />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Description</Form.Label>
          <Form.Control as="textarea" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Type</Form.Label>
          <Form.Select value={type} onChange={(e) => setType(e.target.value as AttributeType)} disabled={!!editing}>
            {ATTRIBUTE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Form.Select>
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Category</Form.Label>
          <Form.Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">-- choose --</option>
            {(categories ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Form.Select>
        </Form.Group>
        {type === 'DROPDOWN' && !editing && (
          <Form.Group className="mb-3">
            <Form.Label>Dropdown options (comma-separated)</Form.Label>
            <Form.Control value={dropdownOptionsText} onChange={(e) => setDropdownOptionsText(e.target.value)} />
          </Form.Group>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button disabled={!name || !categoryId} onClick={handleSave}>
          Save
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
