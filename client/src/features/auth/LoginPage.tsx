import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import { useAuth } from '../../auth/AuthContext';
import { login } from '../../api/auth.api';
import { ApiRequestError } from '../../api/httpClient';

export function LoginPage() {
  const { t } = useTranslation();
  const { refetchUser } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await login(email, password);
      await refetchUser();
      navigate('/');
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'Login failed');
    }
  }

  return (
    <Card className="mx-auto" style={{ maxWidth: 420 }}>
      <Card.Body>
        <Card.Title>{t('auth.loginTitle')}</Card.Title>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>{t('auth.email')}</Form.Label>
            <Form.Control type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>{t('auth.password')}</Form.Label>
            <Form.Control type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Form.Group>
          <Button type="submit" className="w-100 mb-3">{t('auth.submit')}</Button>
        </Form>

        <div className="text-center text-muted small mb-2">{t('auth.orContinueWith')}</div>
        <div className="d-grid gap-2">
          <a className="btn btn-outline-secondary" href="/api/auth/google">Google</a>
          <a className="btn btn-outline-secondary" href="/api/auth/github">GitHub</a>
        </div>
      </Card.Body>
    </Card>
  );
}
