import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { search } from '../../api/search.api';

export function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';

  const { data } = useQuery({
    queryKey: ['search', query],
    queryFn: () => search(query),
    enabled: !!query,
  });

  return (
    <div>
      <h1>Search results for "{query}"</h1>

      <h5 className="mt-4">Positions</h5>
      {(data?.positions ?? []).map((position) => (
        <div key={position.id} className="mb-2">
          <Link to={`/positions/${position.id}`}>{position.title}</Link>
        </div>
      ))}
      {data && data.positions.length === 0 && <p className="text-muted">No matching positions.</p>}

      {data && data.candidates.length > 0 && (
        <>
          <h5 className="mt-4">Candidates</h5>
          {data.candidates.map((candidate) => (
            <div key={candidate.id} className="mb-2">
              {candidate.firstName} {candidate.lastName}
            </div>
          ))}
        </>
      )}
    </div>
  );
}
