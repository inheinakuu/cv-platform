import { Tabs, Tab } from 'react-bootstrap';
import { MeSection } from './MeSection';
import { InfoSection } from './InfoSection';
import { ProjectsSection } from './ProjectsSection';

export function ProfilePage() {
  return (
    <Tabs defaultActiveKey="me" className="mb-3">
      <Tab eventKey="me" title="Me">
        <MeSection />
      </Tab>
      <Tab eventKey="info" title="Info">
        <InfoSection />
      </Tab>
      <Tab eventKey="projects" title="Projects">
        <ProjectsSection />
      </Tab>
    </Tabs>
  );
}
