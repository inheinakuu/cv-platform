import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button, Form } from 'react-bootstrap';
import { createPosition, fetchPosition, setPositionAttributes } from '../../api/positions.api';
import { fetchAttributes } from '../../api/attributes.api';
import { MarkdownEditor } from '../../components/common/MarkdownEditor';

// No id in the URL: create a bare position. Once it exists, editing is just
// attaching/detaching Attributes — rules/operators land in Phase 3.
export function PositionFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  if (id) return <EditPositionAttributes positionId={id} />;
  return <CreatePositionForm onCreated={(newId) => navigate(`/positions/${newId}/edit`)} />;
}

function CreatePositionForm({ onCreated }: { onCreated: (id: string) => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  async function handleSubmit() {
    const position = await createPosition({ title, description });
    onCreated(position.id);
  }

  return (
    <div>
      <h1>New Position</h1>
      <Form.Group className="mb-3">
        <Form.Label>Title</Form.Label>
        <Form.Control value={title} onChange={(e) => setTitle(e.target.value)} />
      </Form.Group>
      <Form.Group className="mb-3">
        <Form.Label>Description</Form.Label>
        <MarkdownEditor value={description} onChange={setDescription} />
      </Form.Group>
      <Button disabled={!title} onClick={handleSubmit}>
        Create
      </Button>
    </div>
  );
}

function EditPositionAttributes({ positionId }: { positionId: string }) {
  const { data: position, refetch } = useQuery({
    queryKey: ['position', positionId],
    queryFn: () => fetchPosition(positionId),
  });
  const { data: allAttributes } = useQuery({ queryKey: ['attributes'], queryFn: () => fetchAttributes() });

  if (!position) return null;

  const selectedIds = new Set(position.attributes.map((a) => a.attributeId));

  async function toggle(attributeId: string) {
    const next = new Set(selectedIds);
    if (next.has(attributeId)) next.delete(attributeId);
    else next.add(attributeId);
    await setPositionAttributes(positionId, [...next]);
    refetch();
  }

  return (
    <div>
      <h1>{position.title}</h1>
      <p className="text-muted">{position.description}</p>

      <h5>Attributes required by this position</h5>
      {(allAttributes ?? []).map((attribute) => (
        <Form.Check
          key={attribute.id}
          type="checkbox"
          label={`${attribute.name} (${attribute.category.name})`}
          checked={selectedIds.has(attribute.id)}
          onChange={() => toggle(attribute.id)}
        />
      ))}
    </div>
  );
}
