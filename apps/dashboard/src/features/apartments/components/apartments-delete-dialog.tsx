'use client';

import { useDeleteApartment } from '@/hooks/api/mutation/use-apartment';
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

import type { Apartment } from '../schemas';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRow: Apartment; 
}

export function ApartmentsDeleteDialog({ open, onOpenChange, currentRow }: Props) {
  const [value, setValue] = useState('');
  
  const { mutate: deleteApartment, isPending } = useDeleteApartment();

  const handleDelete = () => {
   
    if (!currentRow?.id || value.trim() !== currentRow.ref) return;

    deleteApartment(currentRow.id, {
      onSuccess: () => {
        toast.success(
          <div className="flex items-center gap-2">
            <span>
              Appartement <strong className="font-bold">{currentRow.ref}</strong> supprimé avec succès !
            </span>
          </div>,
        );
        onOpenChange(false);
      },
      onError: (error) => {
        toast.error(
          error instanceof Error
            ? error.message
          : 'La suppression de l\'appartement a échoué.'
        );
      },
    });
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      handleConfirm={handleDelete}
      
      disabled={value.trim() !== currentRow.ref || isPending}
      title={
        <span className="text-destructive">
          <IconAlertTriangle
            className="stroke-destructive mr-1 inline-block"
            size={18}
          />
          Supprimer l&apos;appartement
        </span>
      }
      desc={
        <div className="space-y-4">
          <p className="mb-2">
            Êtes-vous sûr de vouloir supprimer l&apos;appartement{' '}
            <span className="font-bold">{currentRow.ref}</span> (ID:{' '}
            <span className="font-bold">{currentRow.id}</span>) ?
            <br />
            Cette action supprimera définitivement cet appartement du système. Elle
            est irréversible.
          </p>

          <Label className="my-2">
            Référence:
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Saisissez la référence de l'apartment pour confirmer la suppression."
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
