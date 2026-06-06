'use client';

import { useDeleteFloor } from '@/hooks/api/mutation/use-floor';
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
import type { Floor } from '../schemas';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRow: Floor;
}

export function FloorsDeleteDialog({ open, onOpenChange, currentRow }: Props) {
  const [value, setValue] = useState('');
  const { mutate: deleteFloor, isPending } = useDeleteFloor();

  const handleDelete = () => {
    if (value.trim() !== currentRow.name || currentRow.id == null) return;

    deleteFloor(currentRow.id, {
      onSuccess: () => {
        toast.success(
          <div className="flex items-center gap-2">
            <span>
              Etage <strong>{currentRow.name}</strong> supprimé avec succès !
            </span>
          </div>,
        );
        onOpenChange(false);
      },
      onError: () => {
        toast.error("La suppression de l'étage a échoué.");
      },
    });
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      handleConfirm={handleDelete}
      disabled={value.trim() !== currentRow.name}
      title={
        <span className="text-destructive">
          <IconAlertTriangle
            className="stroke-destructive mr-1 inline-block"
            size={18}
          />
          Supprimer l&apos;étage
        </span>
      }
      desc={
        <div className="space-y-4">
          <p className="mb-2">
            Êtes-vous sûr de vouloir supprimer l&apos;étage{' '}
            <span className="font-bold">{currentRow.name}</span> (ID:{' '}
            <span className="font-bold">{currentRow.id}</span>) ?
            <br />
            Cette action supprimera définitivement cet étage du système. Elle
            est irréversible.
          </p>

          <Label className="my-2">
            Nom:
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Saisissez le nom l'étage pour confirmer la suppression."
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
