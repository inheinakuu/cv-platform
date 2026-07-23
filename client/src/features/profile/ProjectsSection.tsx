import { useState } from 'react';
import { Button, Card, Form } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { createProject, fetchMyProjects } from '../../api/projects.api';
import { MarkdownEditor } from '../../components/common/MarkdownEditor';
import { TagInput } from '../../components/common/TagInput';
import { ProjectCard } from './ProjectCard';

const emptyForm = { name: '', startDate: '', description: '', tagNames: [] as string[] };

export function ProjectsSection() {
  const { t } = useTranslation();
  const { data: projects, refetch } = useQuery({ queryKey: ['projects'], queryFn: fetchMyProjects });
  const [form, setForm] = useState(emptyForm);
  const [creating, setCreating] = useState(false);

  async function handleCreate() {
    if (!form.name || !form.startDate) return;
    setCreating(true);
    try {
      await createProject(form);
      setForm(emptyForm);
      refetch();
    } finally {
      setCreating(false);
    }
  }

  return (
    <div>
      <h5>{t('profile.projects')}</h5>
      {(projects ?? []).map((project) => (
        <ProjectCard key={project.id} project={project} onConflict={refetch} onDeleted={refetch} />
      ))}

      <Card className="border-dashed">
        <Card.Body>
          <Card.Title className="h6">{t('common.new')}</Card.Title>
          <Form.Control
            className="mb-2"
            placeholder={t('profile.projectName') ?? ''}
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          />
          <Form.Control
            type="date"
            className="mb-2"
            value={form.startDate}
            onChange={(e) => setForm((prev) => ({ ...prev, startDate: e.target.value }))}
          />
          <div className="mb-2">
            <MarkdownEditor
              value={form.description}
              onChange={(v) => setForm((prev) => ({ ...prev, description: v }))}
              rows={3}
            />
          </div>
          <div className="mb-2">
            <TagInput value={form.tagNames} onChange={(tags) => setForm((prev) => ({ ...prev, tagNames: tags }))} />
          </div>
          <Button disabled={creating || !form.name || !form.startDate} onClick={handleCreate}>
            Add project
          </Button>
        </Card.Body>
      </Card>
    </div>
  );
}
