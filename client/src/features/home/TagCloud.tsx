import type { TagCloudEntry } from '../../api/stats.api';

const MIN_FONT_PX = 14;
const MAX_FONT_PX = 32;

// Hand-rolled rather than a library (req #41 judgment call): scaling font-size
// by usage count is ~15 lines and easier to fully explain than a black-box
// dependency for something this small.
export function TagCloud({ tags }: { tags: TagCloudEntry[] }) {
  if (tags.length === 0) return <p className="text-muted">No tags yet.</p>;

  const maxCount = Math.max(...tags.map((tag) => tag.count));

  return (
    <div className="d-flex flex-wrap gap-2 align-items-center">
      {tags.map((tag) => {
        const scale = tag.count / maxCount;
        const fontSize = MIN_FONT_PX + scale * (MAX_FONT_PX - MIN_FONT_PX);
        return (
          <span key={tag.name} style={{ fontSize: `${fontSize}px` }} title={`${tag.count} project(s)`}>
            {tag.name}
          </span>
        );
      })}
    </div>
  );
}
