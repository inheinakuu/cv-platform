import { Row, Col, Form } from 'react-bootstrap';
import { MarkdownViewer } from './MarkdownViewer';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}

// A plain textarea with a live preview covers req #41's "Rich Text" ask without
// pulling in a full WYSIWYG editor — simple enough to explain end to end.
export function MarkdownEditor({ value, onChange, rows = 6 }: MarkdownEditorProps) {
  return (
    <Row>
      <Col md={6}>
        <Form.Control
          as="textarea"
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Markdown supported..."
        />
      </Col>
      <Col md={6} className="border-start">
        <MarkdownViewer>{value || '*Nothing to preview yet*'}</MarkdownViewer>
      </Col>
    </Row>
  );
}
