import { FaPlus } from 'react-icons/fa6';
import { IconUpload } from '@tabler/icons-react';
import { useApartments } from '../context/apartments-context';

export function ApartmentsPrimaryButtons() {
  const { setOpen } = useApartments();
  return (
    <div className="flex items-center gap-2">
      <button
        className="flex items-center gap-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground px-4 py-2 rounded-lg transition-all text-sm font-medium"
        type="button"
        onClick={() => setOpen('import')}
      >
        <IconUpload className="h-4 w-4" />
        <span className="whitespace-nowrap">Importer</span>
      </button>
      <button
        type="button"
        className="flex items-center no-wrap gap-2 bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2 rounded-lg transition-all shadow-lg"
        onClick={() => setOpen('add')}
      >
        <FaPlus className="inline" />
        <span className="whitespace-nowrap">Appartement</span>
      </button>
    </div>
  );
}
