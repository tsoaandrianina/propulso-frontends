import { IconUserPlus } from '@tabler/icons-react';
import { Button } from '@workspace/ui/components/button';
import { useFloors } from '../context/floors-context';

export function FloorsPrimaryButtons() {
  const { setOpen } = useFloors();
  return (
    <div className="flex gap-2">
      <Button className="space-x-1" onClick={() => setOpen('add')}>
        <span>Ajouter un étage</span> <IconUserPlus size={18} />
      </Button>
    </div>
  );
}
