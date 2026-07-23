import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Form } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { fetchDiscussion, postDiscussionMessage } from '../../api/discussions.api';
import type { DiscussionMessage } from '../../api/discussions.api';
import { MarkdownViewer } from '../../components/common/MarkdownViewer';
import { useAuth } from '../../auth/AuthContext';

const POLL_INTERVAL_MS = 3000;

// Polling, not WebSocket: req #20 allows either, and a plain refetchInterval is
// far easier to explain and to keep working on a single free-tier instance.
export function DiscussionPanel({ positionId }: { positionId: string }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState('');

  const { data: messages } = useQuery({
    queryKey: ['discussion', positionId],
    queryFn: () => fetchDiscussion(positionId),
    refetchInterval: POLL_INTERVAL_MS,
  });

  const postMutation = useMutation({
    mutationFn: (body: string) => postDiscussionMessage(positionId, body),
    onSuccess: () => {
      setDraft('');
      queryClient.invalidateQueries({ queryKey: ['discussion', positionId] });
    },
  });

  return (
    <div>
      <h5>{t('positions.discussion')}</h5>
      <div className="mb-3">
        {(messages ?? []).map((message) => (
          <div key={message.id} className="border-bottom pb-2 mb-2">
            <div className="d-flex justify-content-between text-muted small">
              <AuthorName message={message} />
              <span>{new Date(message.createdAt).toLocaleString()}</span>
            </div>
            <MarkdownViewer>{message.body}</MarkdownViewer>
          </div>
        ))}
        {messages?.length === 0 && <p className="text-muted">No messages yet.</p>}
      </div>

      {user && (
        <Form
          onSubmit={(e) => {
            e.preventDefault();
            if (draft.trim()) postMutation.mutate(draft.trim());
          }}
        >
          <Form.Group className="mb-2">
            <Form.Control
              as="textarea"
              rows={2}
              placeholder="Write a message (Markdown supported)..."
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          </Form.Group>
          <Button size="sm" type="submit" disabled={!draft.trim() || postMutation.isPending}>
            {t('common.send')}
          </Button>
        </Form>
      )}
    </div>
  );
}

// The author name links to the candidate's public profile view, but only for
// a staff viewer (req: "if page is viewed by Recruiters") and only when the
// author is actually a Candidate — Recruiter/Admin authors have no public
// profile page (only the owner and Admins ever see a full profile).
function AuthorName({ message }: { message: DiscussionMessage }) {
  const { user } = useAuth();
  const name = message.author.profile ? `${message.author.profile.firstName} ${message.author.profile.lastName}` : 'Unknown';
  const isStaffViewer = user?.role === 'RECRUITER' || user?.role === 'ADMIN';

  if (isStaffViewer && message.author.role === 'CANDIDATE') {
    return <Link to={`/candidates/${message.authorId}`}>{name}</Link>;
  }
  return <span>{name}</span>;
}
