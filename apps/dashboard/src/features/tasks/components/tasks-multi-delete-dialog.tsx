'use client'

import { useState } from 'react'
import { type Table } from '@tanstack/react-table'
import { AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@workspace/ui/components/alert'
import { Input } from '@workspace/ui/components/input'
import { Label } from '@workspace/ui/components/label'
import { ConfirmDialog } from '@workspace/ui/components/confirm-dialog'

type TaskMultiDeleteDialogProps<TData> = {
  open: boolean
  onOpenChange: (open: boolean) => void
  table: Table<TData>
}

const CONFIRM_WORD = 'SUPPRIMER'
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export function TasksMultiDeleteDialog<TData>({
  open,
  onOpenChange,
  table,
}: TaskMultiDeleteDialogProps<TData>) {
  const [value, setValue] = useState('')

  const selectedRows = table.getFilteredSelectedRowModel().rows

  const handleDelete = () => {
    if (value.trim() !== CONFIRM_WORD) {
      toast.error(`Veuillez saisir "${CONFIRM_WORD}" pour confirmer.`)
      return
    }

    onOpenChange(false)

    toast.promise(delay(2000), {
      loading: 'Suppression des tâches...',
      success: () => {
        setValue('')
        table.resetRowSelection()
        return `${selectedRows.length} tâche${
          selectedRows.length > 1 ? 's' : ''
        } supprimée${selectedRows.length > 1 ? 's' : ''}.`
      },
      error: 'Erreur',
    })
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      handleConfirm={handleDelete}
      disabled={value.trim() !== CONFIRM_WORD}
      title={
        <span className='text-destructive'>
          <AlertTriangle
            className='me-1 inline-block stroke-destructive'
            size={18}
          />{' '}
          Supprimer {selectedRows.length} tâche
          {selectedRows.length > 1 ? 's' : ''}
        </span>
      }
      desc={
        <div className='space-y-4'>
          <p className='mb-2'>
            Voulez-vous vraiment supprimer les tâches sélectionnées ? <br />
            Cette action est irréversible.
          </p>

          <Label className='my-4 flex flex-col items-start gap-1.5'>
            <span className=''>Confirmez en tapant "{CONFIRM_WORD}" :</span>
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={`Saisissez "${CONFIRM_WORD}" pour confirmer.`}
            />
          </Label>

          <Alert variant='destructive'>
            <AlertTitle>Attention !</AlertTitle>
            <AlertDescription>
              Soyez prudent, cette action ne peut pas être annulée.
            </AlertDescription>
          </Alert>
        </div>
      }
      confirmText='Supprimer'
      destructive
    />
  )
}
