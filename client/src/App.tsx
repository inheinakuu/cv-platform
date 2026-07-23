import { Route, Routes } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { RequireAuth } from './auth/RequireAuth';
import { HomePage } from './features/home/HomePage';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';
import { NotFoundPage } from './pages/NotFoundPage';

function ProfilePlaceholder() {
  return <p>Profile page — coming in the next phase.</p>;
}

function App() {
  return (
    <>
      <Header />
      <Container as="main" className="pb-5">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<RequireAuth />}>
            <Route path="/profile" element={<ProfilePlaceholder />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Container>
      <Footer />
    </>
  );
}

export default App;
