import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'react-bootstrap';
import { fetchCandidatePublicCvs, fetchCandidatePublicProfile } from '../../api/candidates.api';

// The read-only "personal page" a Recruiter reaches from a Discussion
// author's name or from search — deliberately limited to display fields
// (req: only the owner and Admins may see the full editable profile).
export function CandidatePublicProfilePage() {
  const { id } = useParams();
  const { data: profile } = useQuery({
    queryKey: ['candidate-public-profile', id],
    queryFn: () => fetchCandidatePublicProfile(id!),
    enabled: !!id,
  });
  const { data: cvs } = useQuery({
    queryKey: ['candidate-public-cvs', id],
    queryFn: () => fetchCandidatePublicCvs(id!),
    enabled: !!id,
  });

  if (!profile) return null;

  return (
    <div>
      <div className="d-flex align-items-center gap-3 mb-4">
        {profile.photoUrl && (
          <Image src={profile.photoUrl} roundedCircle width={80} height={80} style={{ objectFit: 'cover' }} />
        )}
        <div>
          <h1 className="mb-0">
            {profile.firstName} {profile.lastName}
          </h1>
          {profile.location && <p className="text-muted mb-0">{profile.location}</p>}
        </div>
      </div>

      <h5>Published CVs</h5>
      {(cvs ?? []).length === 0 && <p className="text-muted">No published CVs.</p>}
      <ul className="list-unstyled">
        {(cvs ?? []).map((cv) => (
          <li key={cv.id} className="mb-1">
            <Link to={`/cv/${cv.id}`}>{cv.positionTitle}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
