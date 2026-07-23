import { useState } from 'react';
import { Form, Row, Col, Button } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import { fetchAttributes, deleteAttribute } from '../../api/attributes.api';
import { fetchCategories } from '../../api/categories.api';
import { DataTable } from '../../components/common/DataTable';
import { Toolbar } from '../../components/common/Toolbar';
import { AttributeFormModal } from './AttributeFormModal';

export function AttributeLibraryPage() {
  const [prefix, setPrefix] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [recentlyUsed, setRecentlyUsed] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: fetchCategories });
  const { data: attributes, refetch } = useQuery({
    queryKey: ['attributes', prefix, categoryId, recentlyUsed],
    queryFn: () => fetchAttributes({ prefix: prefix || undefined, categoryId: categoryId || undefined, recentlyUsed }),
  });

  const selected = (attributes ?? []).find((a) => a.id === selectedId);

  async function handleDelete() {
    if (!selected || !window.confirm(`Delete attribute "${selected.name}"?`)) return;
    await deleteAttribute(selected.id);
    setSelectedId(null);
    refetch();
  }

  return (
    <div>
      <h1>Attribute Library</h1>

      <Row className="mb-3 g-2">
        <Col md={4}>
          <Form.Control placeholder="Search by name..." value={prefix} onChange={(e) => setPrefix(e.target.value)} />
        </Col>
        <Col md={4}>
          <Form.Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">All categories</option>
            {(categories ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Form.Select>
        </Col>
        <Col md={4}>
          <Form.Check
            type="checkbox"
            label="Recently used"
            checked={recentlyUsed}
            onChange={(e) => setRecentlyUsed(e.target.checked)}
          />
        </Col>
      </Row>

      <Toolbar
        hasSelection={!!selected}
        onEdit={() => setShowModal(true)}
        onDelete={handleDelete}
        extra={
          <Button size="sm" onClick={() => { setSelectedId(null); setShowModal(true); }}>
            New attribute
          </Button>
        }
      />

      <DataTable
        columns={[
          { key: 'name', header: 'Name', render: (a) => a.name },
          { key: 'type', header: 'Type', render: (a) => a.type },
          { key: 'category', header: 'Category', render: (a) => a.category.name },
        ]}
        rows={attributes ?? []}
        getRowId={(a) => a.id}
        selectedId={selectedId}
        onSelectRow={setSelectedId}
        emptyMessage="No attributes yet."
      />

      <AttributeFormModal
        show={showModal}
        editing={selected}
        onClose={() => setShowModal(false)}
        onSaved={() => {
          setShowModal(false);
          refetch();
        }}
      />
    </div>
  );
}
