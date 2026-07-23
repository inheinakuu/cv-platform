import AsyncCreatableSelect from 'react-select/async-creatable';
import { searchTags } from '../../api/tags.api';

interface TagOption {
  value: string;
  label: string;
}

interface TagInputProps {
  value: string[];
  onChange: (tagNames: string[]) => void;
}

async function loadTagOptions(prefix: string): Promise<TagOption[]> {
  const tags = await searchTags(prefix);
  return tags.map((tag) => ({ value: tag.name, label: tag.name }));
}

// Wraps react-select's async-creatable variant (req #41: don't hand-roll a tag input) —
// options come from /api/tags?prefix=, and typing a new name creates it on save.
export function TagInput({ value, onChange }: TagInputProps) {
  return (
    <AsyncCreatableSelect<TagOption, true>
      isMulti
      cacheOptions
      defaultOptions
      loadOptions={loadTagOptions}
      value={value.map((name) => ({ value: name, label: name }))}
      onChange={(selected) => onChange(selected.map((option) => option.value))}
      placeholder="Add technology tags..."
    />
  );
}
