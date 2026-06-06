'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@workspace/ui/components/dialog';
import { LeadForm } from './lead-form';
import type { Contact } from '../schemas';

interface Props {
  currentRow?: Contact;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LeadsActionDialog({ currentRow, open, onOpenChange }: Props) {
  const isEdit = !!currentRow;

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="text-left">
          <DialogTitle>
            {isEdit ? 'Modifier le prospect' : 'Ajouter un nouveau prospect'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Modifiez les informations du prospect ici.'
              : 'Créez un nouveau prospect ici.'}{' '}
            Cliquez sur enregistrer quand vous avez terminé.
          </DialogDescription>
        </DialogHeader>
        <LeadForm
          currentRow={currentRow}
          open={open}
          onSuccess={() => onOpenChange(false)}
          bodyClassName="-mr-4 pr-4"
          footerWrapper={DialogFooter}
        />
      </DialogContent>
    </Dialog>
  );
}
