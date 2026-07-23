import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import { useAuth } from '../../auth/AuthContext';
import { register } from '../../api/auth.api';
import { ApiRequestError } from '../../api/httpClient';

export function RegisterPage() {
  const { t } = useTranslation();
  const { refetchUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '', firstName: '', lastName: '' });
  const [error, setError] = useState<string | null>(null);

  function updateField(field: keyof typeof form) {
    return (event: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await register(form);
      await refetchUser();
      navigate('/');
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'Registration failed');
    }
  }

  return (
    <Card className="mx-auto" style={{ maxWidth: 420 }}>
      <Card.Body>
        <Card.Title>{t('auth.registerTitle')}</Card.Title>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>{t('auth.firstName')}</Form.Label>
            <Form.Control value={form.firstName} onChange={updateField('firstName')} required />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>{t('auth.lastName')}</Form.Label>
            <Form.Control value={form.lastName} onChange={updateField('lastName')} required />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>{t('auth.email')}</Form.Label>
            <Form.Control type="email" value={form.email} onChange={updateField('email')} required />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>{t('auth.password')}</Form.Label>
            <Form.Control type="password" minLength={8} value={form.password} onChange={updateField('password')} required />
          </Form.Group>
          <Button type="submit" className="w-100">{t('auth.submit')}</Button>
        </Form>
      </Card.Body>
    </Card>
  );
}
