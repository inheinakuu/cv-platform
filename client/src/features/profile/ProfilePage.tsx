import { Tabs, Tab } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { MeSection } from './MeSection';
import { InfoSection } from './InfoSection';
import { ProjectsSection } from './ProjectsSection';

export function ProfilePage() {
  const { t } = useTranslation();
  return (
    <Tabs defaultActiveKey="me" className="mb-3">
      <Tab eventKey="me" title={t('profile.me')}>
        <MeSection />
      </Tab>
      <Tab eventKey="info" title={t('profile.info')}>
        <InfoSection />
      </Tab>
      <Tab eventKey="projects" title={t('profile.projects')}>
        <ProjectsSection />
      </Tab>
    </Tabs>
  );
}
