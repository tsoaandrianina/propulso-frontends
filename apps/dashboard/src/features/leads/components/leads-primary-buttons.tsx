import { IconUserPlus } from '@tabler/icons-react';
import { Button } from '@workspace/ui/components/button';
import { useLeads } from '../context/leads-context';

export function LeadsPrimaryButtons() {
  const { setOpen } = useLeads();
  return (
    <div className="flex gap-2">
      <Button className="space-x-1" onClick={() => setOpen('add')}>
        <span>Ajouter un lead</span> <IconUserPlus size={18} />
      </Button>
    </div>
  );
}
