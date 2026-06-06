'use client';

import { useDeleteLead } from '@/hooks/api/mutation/use-lead';
import { IconAlertTriangle } from '@tabler/icons-react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@workspace/ui/components/alert';
import { ConfirmDialog } from '@workspace/ui/components/confirm-dialog';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';
import { useState } from 'react';
import { toast } from 'sonner';
import type { Contact } from '../schemas';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRow: Contact;
}

export function LeadsDeleteDialog({ open, onOpenChange, currentRow }: Props) {
  const [value, setValue] = useState('');
  const { mutate: deleteLead, isPending } = useDeleteLead();

  const leadFullName = `${currentRow.person?.firstName || ''} ${currentRow.person?.lastName || ''}`.trim();

  const handleDelete = () => {
    if (value.trim() !== leadFullName || currentRow.id == null) return;

    deleteLead(currentRow.id, {
      onSuccess: () => {
        toast.success(
          <div className="flex items-center gap-2">
            <span>
              Lead <strong>{leadFullName}</strong> supprimé avec succès !
            </span>
          </div>,
        );
        onOpenChange(false);
      },
      onError: () => {
        toast.error('La suppression du lead a échoué.');
      },
    });
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      handleConfirm={handleDelete}
      disabled={value.trim() !== leadFullName}
      title={
        <span className="text-destructive">
          <IconAlertTriangle
            className="stroke-destructive mr-1 inline-block"
            size={18}
          />
          Supprimer le lead
        </span>
      }
      desc={
        <div className="space-y-4">
          <p className="mb-2">
            Êtes-vous sûr de vouloir supprimer le lead{' '}
            <span className="font-bold">{leadFullName}</span> (ID:{' '}
            <span className="font-bold">{currentRow.id}</span>) ?
            <br />
            Cette action supprimera définitivement ce lead du système. Elle
            est irréversible.
          </p>

          <Label className="my-2">
            Nom complet du lead à supprimer :
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Saisissez le nom complet du lead pour confirmer la suppression."
            />
          </Label>

          <Alert variant="destructive">
            <AlertTitle>Attention !</AlertTitle>
            <AlertDescription>
              Soyez prudent, cette opération ne peut pas être annulée.
            </AlertDescription>
          </Alert>
        </div>
      }
      confirmText={isPending ? 'Suppression...' : 'Supprimer'}
      destructive
    />
  );
}
