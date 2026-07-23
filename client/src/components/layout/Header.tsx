import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Form, Nav, Navbar } from 'react-bootstrap';
import { useAuth } from '../../auth/AuthContext';
import { useTheme } from '../../theme/ThemeContext';
import { logout as apiLogout } from '../../api/auth.api';

export function Header() {
  const { t, i18n } = useTranslation();
  const { user, refetchUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  async function handleLogout() {
    await apiLogout();
    await refetchUser();
    navigate('/');
  }

  function handleSearchSubmit(event: FormEvent) {
    event.preventDefault();
    if (searchTerm.trim()) navigate(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
  }

  return (
    <Navbar bg="body-tertiary" expand="md" className="mb-4 border-bottom">
      <Container>
        <Navbar.Brand as={Link} to="/">CV Platform</Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/">{t('nav.home')}</Nav.Link>
            <Nav.Link as={Link} to="/positions">{t('nav.positions')}</Nav.Link>
            {user && <Nav.Link as={Link} to="/profile">{t('nav.profile')}</Nav.Link>}
            {user?.role === 'CANDIDATE' && <Nav.Link as={Link} to="/cv">My CVs</Nav.Link>}
            {(user?.role === 'RECRUITER' || user?.role === 'ADMIN') && (
              <Nav.Link as={Link} to="/attributes">{t('nav.attributes')}</Nav.Link>
            )}
            {user?.role === 'ADMIN' && <Nav.Link as={Link} to="/admin">{t('nav.admin')}</Nav.Link>}
          </Nav>

          <Form className="d-flex me-3" onSubmit={handleSearchSubmit}>
            <Form.Control
              type="search"
              size="sm"
              placeholder={t('nav.search') ?? ''}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </Form>

          <Nav className="align-items-center gap-2">
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={toggleTheme}>
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <Form.Select
              size="sm"
              style={{ width: 'auto' }}
              value={i18n.language}
              onChange={(e) => i18n.changeLanguage(e.target.value)}
            >
              <option value="en">EN</option>
              <option value="ru">RU</option>
            </Form.Select>

            {user ? (
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleLogout}>
                {t('nav.logout')}
              </button>
            ) : (
              <>
                <Nav.Link as={Link} to="/login">{t('nav.login')}</Nav.Link>
                <Nav.Link as={Link} to="/register">{t('nav.register')}</Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
