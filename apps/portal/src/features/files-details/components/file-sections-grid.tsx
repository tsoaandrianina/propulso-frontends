import type { FileSection } from '../data/file-details';
import { FileSectionCard } from './file-section-card';

type Props = {
  sections: FileSection[];
};

export function FileSectionsGrid({ sections }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {sections.map((section) => (
        <FileSectionCard key={section.title} section={section} />
      ))}
    </div>
  );
}

