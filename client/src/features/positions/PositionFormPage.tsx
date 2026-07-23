import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Form, Row, Col } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import {
  ALLOWED_OPERATORS,
  createPosition,
  fetchPosition,
  setPositionAttributes,
  updatePosition,
} from '../../api/positions.api';
import type { AccessOperator, PositionAttributeRuleInput } from '../../api/positions.api';
import { fetchAttributes } from '../../api/attributes.api';
import type { Attribute } from '../../api/attributes.api';
import { MarkdownEditor } from '../../components/common/MarkdownEditor';
import { ApiRequestError } from '../../api/httpClient';

export function PositionFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  if (id) return <EditPositionPage positionId={id} />;
  return <CreatePositionForm onCreated={(newId) => navigate(`/positions/${newId}/edit`)} />;
}

function CreatePositionForm({ onCreated }: { onCreated: (id: string) => void }) {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  async function handleSubmit() {
    const position = await createPosition({ title, description });
    onCreated(position.id);
  }

  return (
    <div>
      <h1>{t('positions.newPosition')}</h1>
      <Form.Group className="mb-3">
        <Form.Label>{t('common.title')}</Form.Label>
        <Form.Control value={title} onChange={(e) => setTitle(e.target.value)} />
      </Form.Group>
      <Form.Group className="mb-3">
        <Form.Label>{t('common.description')}</Form.Label>
        <MarkdownEditor value={description} onChange={setDescription} />
      </Form.Group>
      <Button disabled={!title} onClick={handleSubmit}>
        {t('common.create')}
      </Button>
    </div>
  );
}

function toRuleMap(attributes: { attributeId: string; operator: AccessOperator | null; compareValue: string | null }[]) {
  return new Map(attributes.map((a) => [a.attributeId, { attributeId: a.attributeId, operator: a.operator ?? undefined, compareValue: a.compareValue ?? undefined }]));
}

function EditPositionPage({ positionId }: { positionId: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: position, refetch } = useQuery({
    queryKey: ['position', positionId],
    queryFn: () => fetchPosition(positionId),
  });
  const { data: allAttributes } = useQuery({ queryKey: ['attributes'], queryFn: () => fetchAttributes() });

  const [title, setTitle] = useState<string | null>(null);
  const [description, setDescription] = useState<string | null>(null);
  const [maxProjects, setMaxProjects] = useState<number | null>(null);
  const [rules, setRules] = useState<Map<string, PositionAttributeRuleInput> | null>(null);

  if (!position) return null;

  // Local editable state is seeded from the fetched position the first time it
  // arrives, then edited independently until Save is pressed.
  const effectiveTitle = title ?? position.title;
  const effectiveDescription = description ?? position.description;
  const effectiveMaxProjects = maxProjects ?? position.maxProjects;
  const effectiveRules = rules ?? toRuleMap(position.attributes);

  function updateRule(attributeId: string, patch: Partial<PositionAttributeRuleInput>) {
    const next = new Map(effectiveRules);
    next.set(attributeId, { ...(next.get(attributeId) ?? { attributeId }), attributeId, ...patch });
    setRules(next);
  }

  function toggleAttribute(attributeId: string) {
    const next = new Map(effectiveRules);
    if (next.has(attributeId)) next.delete(attributeId);
    else next.set(attributeId, { attributeId });
    setRules(next);
  }

  async function handleSave() {
    try {
      await updatePosition(positionId, {
        version: position!.version,
        title: effectiveTitle,
        description: effectiveDescription,
        maxProjects: effectiveMaxProjects,
      });
      await setPositionAttributes(positionId, [...effectiveRules.values()]);
      await queryClient.invalidateQueries({ queryKey: ['positions'] });
      await refetch();
      window.alert('Saved.');
    } catch (err) {
      if (err instanceof ApiRequestError) window.alert(err.message);
    }
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1>{t('positions.editPosition')}</h1>
        <Button variant="secondary" size="sm" onClick={() => navigate(`/positions/${positionId}`)}>
          {t('common.view')}
        </Button>
      </div>

      <Form.Group className="mb-3">
        <Form.Label>{t('common.title')}</Form.Label>
        <Form.Control value={effectiveTitle} onChange={(e) => setTitle(e.target.value)} />
      </Form.Group>
      <Form.Group className="mb-3">
        <Form.Label>{t('common.description')}</Form.Label>
        <MarkdownEditor value={effectiveDescription} onChange={setDescription} />
      </Form.Group>
      <Form.Group className="mb-3" style={{ maxWidth: 200 }}>
        <Form.Label>{t('positions.maxProjects')}</Form.Label>
        <Form.Control
          type="number"
          min={1}
          value={effectiveMaxProjects}
          onChange={(e) => setMaxProjects(Number(e.target.value))}
        />
      </Form.Group>

      <h5>{t('positions.accessRules')}</h5>
      <p className="text-muted small">{t('positions.accessRulesHint')}</p>
      {(allAttributes ?? []).map((attribute) => (
        <AttributeRuleRow
          key={attribute.id}
          attribute={attribute}
          rule={effectiveRules.get(attribute.id)}
          onToggle={() => toggleAttribute(attribute.id)}
          onChange={(patch) => updateRule(attribute.id, patch)}
        />
      ))}

      <Button className="mt-3" onClick={handleSave}>
        {t('common.save')}
      </Button>
    </div>
  );
}

interface AttributeRuleRowProps {
  attribute: Attribute;
  rule: PositionAttributeRuleInput | undefined;
  onToggle: () => void;
  onChange: (patch: Partial<PositionAttributeRuleInput>) => void;
}

// One attribute in the rule builder: a checkbox to include it, plus (only for
// rule-eligible types) an operator + comparison value once it's checked.
function AttributeRuleRow({ attribute, rule, onToggle, onChange }: AttributeRuleRowProps) {
  const { t } = useTranslation();
  const operators = ALLOWED_OPERATORS[attribute.type];

  return (
    <Row className="align-items-center mb-2">
      <Col xs="auto">
        <Form.Check
          type="checkbox"
          label={`${attribute.name} (${attribute.category.name})`}
          checked={!!rule}
          onChange={onToggle}
        />
      </Col>
      {rule && operators.length > 0 && (
        <>
          <Col xs="auto">
            <Form.Select
              size="sm"
              value={rule.operator ?? ''}
              onChange={(e) => onChange({ operator: (e.target.value || undefined) as AccessOperator | undefined })}
            >
              <option value="">{t('positions.noRule')}</option>
              {operators.map((op) => (
                <option key={op} value={op}>
                  {op}
                </option>
              ))}
            </Form.Select>
          </Col>
          {rule.operator && (
            <Col xs="auto">
              <Form.Control
                size="sm"
                placeholder="value"
                value={rule.compareValue ?? ''}
                onChange={(e) => onChange({ compareValue: e.target.value })}
              />
            </Col>
          )}
        </>
      )}
    </Row>
  );
}
