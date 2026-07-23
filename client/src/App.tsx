import { Route, Routes } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { RequireAuth } from './auth/RequireAuth';
import { RequireRole } from './auth/RequireRole';
import { HomePage } from './features/home/HomePage';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';
import { ProfilePage } from './features/profile/ProfilePage';
import { AttributeLibraryPage } from './features/attributes/AttributeLibraryPage';
import { PositionListPage } from './features/positions/PositionListPage';
import { PositionFormPage } from './features/positions/PositionFormPage';
import { PositionDetailPage } from './features/positions/PositionDetailPage';
import { CvListPage } from './features/cvList/CvListPage';
import { CvViewPage } from './features/cvView/CvViewPage';
import { SearchResultsPage } from './features/search/SearchResultsPage';
import { CandidatePublicProfilePage } from './features/candidates/CandidatePublicProfilePage';
import { UserManagementPage } from './features/admin/UserManagementPage';
import { AdminUserProfilePage } from './features/admin/AdminUserProfilePage';
import { NotFoundPage } from './pages/NotFoundPage';

function App() {
  return (
    <>
      <Header />
      <Container as="main" className="pb-5">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/positions" element={<PositionListPage />} />
          <Route path="/positions/:id" element={<PositionDetailPage />} />
          <Route path="/search" element={<SearchResultsPage />} />

          <Route element={<RequireAuth />}>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/cv" element={<CvListPage />} />
            <Route path="/cv/:id" element={<CvViewPage />} />
          </Route>

          <Route element={<RequireRole roles={['RECRUITER', 'ADMIN']} />}>
            <Route path="/attributes" element={<AttributeLibraryPage />} />
            <Route path="/positions/new" element={<PositionFormPage />} />
            <Route path="/positions/:id/edit" element={<PositionFormPage />} />
            <Route path="/candidates/:id" element={<CandidatePublicProfilePage />} />
          </Route>

          <Route element={<RequireRole roles={['ADMIN']} />}>
            <Route path="/admin" element={<UserManagementPage />} />
            <Route path="/admin/users/:id/profile" element={<AdminUserProfilePage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Container>
      <Footer />
    </>
  );
}

export default App;
