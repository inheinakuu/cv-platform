import { useEffect, useState } from 'react';
import { Card, Form, Button } from 'react-bootstrap';
import type { Project, ProjectInput } from '../../api/projects.api';
import { updateProject, deleteProject } from '../../api/projects.api';
import { MarkdownEditor } from '../../components/common/MarkdownEditor';
import { TagInput } from '../../components/common/TagInput';
import { AutosaveStatusBadge } from '../../components/common/AutosaveStatusBadge';
import { useAutosave } from '../../hooks/useAutosave';

interface ProjectCardProps {
  project: Project;
  onConflict: () => void;
  onDeleted: () => void;
}

type ProjectDraft = ProjectInput & { version: number };

function toDraft(project: Project): ProjectDraft {
  return {
    version: project.version,
    name: project.name,
    startDate: project.startDate.slice(0, 10),
    endDate: project.endDate?.slice(0, 10),
    description: project.description,
    tagNames: project.tags.map((t) => t.tag.name),
  };
}

export function ProjectCard({ project, onConflict, onDeleted }: ProjectCardProps) {
  const [draft, setDraft] = useState<ProjectDraft>(() => toDraft(project));

  useEffect(() => {
    if (project.version > draft.version) setDraft(toDraft(project));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project]);

  const status = useAutosave(
    draft,
    async (value) => {
      await updateProject(project.id, value);
      setDraft((prev) => (prev.version === value.version ? { ...prev, version: prev.version + 1 } : prev));
    },
    { onConflict },
  );

  function updateField<K extends keyof ProjectDraft>(field: K, value: ProjectDraft[K]) {
    setDraft((prev) => ({ ...prev, [field]: value }));
  }

  async function handleDelete() {
    await deleteProject(project.id);
    onDeleted();
  }

  return (
    <Card className="mb-3">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start mb-2">
          <Form.Control
            className="w-auto"
            value={draft.name}
            onChange={(e) => updateField('name', e.target.value)}
          />
          <div>
            <AutosaveStatusBadge status={status} />
            <Button size="sm" variant="outline-danger" className="ms-2" onClick={handleDelete}>
              Delete
            </Button>
          </div>
        </div>
        <div className="d-flex gap-2 mb-2">
          <Form.Control type="date" value={draft.startDate} onChange={(e) => updateField('startDate', e.target.value)} />
          <Form.Control
            type="date"
            value={draft.endDate ?? ''}
            onChange={(e) => updateField('endDate', e.target.value || undefined)}
          />
        </div>
        <div className="mb-2">
          <MarkdownEditor value={draft.description} onChange={(v) => updateField('description', v)} rows={3} />
        </div>
        <TagInput value={draft.tagNames} onChange={(tags) => updateField('tagNames', tags)} />
      </Card.Body>
    </Card>
  );
}
