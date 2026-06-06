import {
  DrawerContent,
  DrawerClose,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@workspace/ui/components/drawer';
import { FaXmark } from 'react-icons/fa6';
import { CreateLeadForm } from './create-lead-form';
import type { LeadResponse } from '../schemas';

interface CreateLeadDrawerContentProps {
  open: boolean;
  onSuccess: (lead?: LeadResponse) => void;
  onCancel: () => void;
  className?: string;
  title?: string;
  initialPipelineStage?: string | null;
}

export function CreateLeadDrawerContent({
  open,
  onSuccess,
  onCancel,
  className = 'data-[vaul-drawer-direction=right]:sm:max-w-[480px]',
  title = 'Créer Lead',
  initialPipelineStage = null,
}: CreateLeadDrawerContentProps) {
  return (
    <DrawerContent className={className}>
      <DrawerHeader className="text-left border-b border-white/10 py-5">
        <div className="flex items-center justify-between gap-3">
          <DrawerTitle className="text-2xl">{title}</DrawerTitle>
          <DrawerClose asChild>
            <button
              type="button"
              className="text-dark-text-secondary hover:text-white transition-colors"
              aria-label="Fermer"
            >
              <FaXmark className="h-4 w-4" />
            </button>
          </DrawerClose>
        </div>
      </DrawerHeader>
      <CreateLeadForm
        open={open}
        onSuccess={onSuccess}
        onCancel={onCancel}
        initialPipelineStage={initialPipelineStage}
        bodyClassName="flex-1 overflow-y-auto px-4 pb-4 scrollbar-thin"
        footerWrapper={DrawerFooter}
      />
    </DrawerContent>
  );
}
