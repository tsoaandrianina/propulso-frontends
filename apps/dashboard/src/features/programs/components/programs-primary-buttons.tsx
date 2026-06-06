import { IconUserPlus } from '@tabler/icons-react';
import { Button } from '@workspace/ui/components/button';
import { usePrograms } from '../context/programs-context';

export function ProgramsPrimaryButtons() {
  const { setOpen } = usePrograms();
  return (
    <div className="flex gap-2">
      <Button className="space-x-1" onClick={() => setOpen('add')}>
        <span>Ajouter un programme</span> <IconUserPlus size={18} />
      </Button>
    </div>
  );
}
