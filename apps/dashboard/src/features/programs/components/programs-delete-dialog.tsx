'use client';

import { useDeleteProgram } from '@/hooks/api/mutation/use-program';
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
import type { Program } from '../schemas';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRow: Program;
}

export function ProgramsDeleteDialog({
  open,
  onOpenChange,
  currentRow,
}: Props) {
  const [value, setValue] = useState('');
  const { mutate: deleteProgram, isPending } = useDeleteProgram();

  const handleDelete = () => {
    if (value.trim() !== currentRow.name || currentRow.id == null) return;

    deleteProgram(currentRow.id, {
      onSuccess: () => {
        toast.success(
          <div className="flex items-center gap-2">
            <span>
              Programme <strong>{currentRow.name}</strong> supprimé avec succès
              !
            </span>
          </div>,
        );
        onOpenChange(false);
      },
      onError: () => {
        toast.error('La suppression du programme a échoué.');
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
          Supprimer le programme
        </span>
      }
      desc={
        <div className="space-y-4">
          <p className="mb-2">
            Êtes-vous sûr de vouloir supprimer le programme{' '}
            <span className="font-bold">{currentRow.name}</span> ?
          </p>

          <Alert variant="destructive">
            <AlertTitle>Information</AlertTitle>
            <AlertDescription>
              <div>
                Le programme sera <strong>archivé</strong> et pourra être{' '}
                <strong>restauré</strong> depuis la liste des programmes supprimés.
              </div>
            </AlertDescription>
          </Alert>

          <Label className="my-2">
            Nom:
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Saisissez le nom du programme pour confirmer la suppression."
            />
          </Label>
        </div>
      }
      confirmText={isPending ? 'Suppression...' : 'Supprimer'}
      destructive
    />
  );
}
