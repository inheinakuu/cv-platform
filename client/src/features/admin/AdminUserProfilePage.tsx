import { useParams } from 'react-router-dom';
import { MeSection } from '../profile/MeSection';
import { InfoSection } from '../profile/InfoSection';

// Admin editing another user's Profile (req #8) — reuses the exact same
// section components and autosave-with-version behavior as the candidate's
// own /profile page, just pointed at a different user id.
export function AdminUserProfilePage() {
  const { id } = useParams();
  if (!id) return null;

  return (
    <div>
      <h1>Edit Profile (Admin)</h1>
      <MeSection forUserId={id} />
      <hr />
      <InfoSection forUserId={id} />
    </div>
  );
}
