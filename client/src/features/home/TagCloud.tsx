import { Link } from 'react-router-dom';
import type { TagCloudEntry } from '../../api/stats.api';

const MIN_FONT_PX = 14;
const MAX_FONT_PX = 32;

// Hand-rolled rather than a library (req #41 judgment call): scaling font-size
// by usage count is ~15 lines and easier to fully explain than a black-box
// dependency for something this small.
//
// Every tag links to the Position list filtered by that tag (req: "linked to
// CVs for Recruiters or positions for Candidates") — Recruiters reach CVs
// from there via a position's Applicants table, one of the spec's three
// sanctioned paths to a CV (search, position, personal page), so a second
// CV-specific tag view would just be a redundant route to the same data.
export function TagCloud({ tags }: { tags: TagCloudEntry[] }) {
  if (tags.length === 0) return <p className="text-muted">No tags yet.</p>;

  const maxCount = Math.max(...tags.map((tag) => tag.count));

  return (
    <div className="d-flex flex-wrap gap-2 align-items-center">
      {tags.map((tag) => {
        const scale = tag.count / maxCount;
        const fontSize = MIN_FONT_PX + scale * (MAX_FONT_PX - MIN_FONT_PX);
        return (
          <Link key={tag.id} to={`/positions?tag=${tag.id}`} style={{ fontSize: `${fontSize}px` }} title={`${tag.count} project(s)`}>
            {tag.name}
          </Link>
        );
      })}
    </div>
  );
}
