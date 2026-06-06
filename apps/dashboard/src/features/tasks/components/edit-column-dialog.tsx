import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@workspace/ui/components/dialog'
import { Button } from '@workspace/ui/components/button'
import { Input } from '@workspace/ui/components/input'
import { Label } from '@workspace/ui/components/label'
import { ConfirmDialog } from '@workspace/ui/components/confirm-dialog'
import { useTaskKanbanStore } from '../stores/task-kanban-store'
import {
  useUpdateTaskBoardColumn,
  useDeleteTaskBoardColumn,
} from '@/hooks/api/mutation/use-task-board-mutations'

export function EditColumnDialog() {
  const {
    isEditColumnDialogOpen,
    setEditColumnDialogOpen,
    editingColumn,
    setEditingColumn,
  } = useTaskKanbanStore()
  const [name, setName] = useState('')
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const updateColumn = useUpdateTaskBoardColumn()
  const deleteColumn = useDeleteTaskBoardColumn()

  useEffect(() => {
    if (editingColumn) {
      setName(editingColumn.name)
    }
  }, [editingColumn])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingColumn || !name.trim()) return

    updateColumn.mutate(
      { columnId: editingColumn.id, payload: { name: name.trim() } },
      {
        onSuccess: () => {
          toast.success(`Colonne "${name}" modifiée`)
          handleClose()
        },
      }
    )
  }

  const handleDelete = () => {
    if (!editingColumn) return
    deleteColumn.mutate(editingColumn.id, {
      onSuccess: () => {
        toast.success(`Colonne "${editingColumn.name}" supprimée`)
        setDeleteConfirmOpen(false)
        handleClose()
      },
    })
  }

  const handleClose = () => {
    setEditColumnDialogOpen(false)
    setEditingColumn(null)
  }

  return (
    <>
      <Dialog open={isEditColumnDialogOpen} onOpenChange={handleClose}>
        <DialogContent className="bg-dark-card border-dark-border sm:max-w-md">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>Modifier la colonne</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-column-name">Nom</Label>
                <Input
                  id="edit-column-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-dark-bg border-dark-border"
                  autoFocus
                />
              </div>
            </div>
            <DialogFooter className="flex justify-between!">
              <Button
                type="button"
                variant="destructive"
                onClick={() => setDeleteConfirmOpen(true)}
              >
                Supprimer
              </Button>
              <div className="flex gap-2">
                <Button type="button" variant="ghost" onClick={handleClose}>
                  Annuler
                </Button>
                <Button
                  type="submit"
                  disabled={!name.trim() || updateColumn.isPending}
                >
                  {updateColumn.isPending ? 'Enregistrement...' : 'Enregistrer'}
                </Button>
              </div>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        destructive
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        handleConfirm={handleDelete}
        className="max-w-md"
        title={`Supprimer la colonne : ${editingColumn?.name} ?`}
        desc="Les tâches dans cette colonne ne seront pas supprimées, elles perdront simplement leur assignation de colonne."
        confirmText={deleteColumn.isPending ? 'Suppression...' : 'Supprimer'}
        isLoading={deleteColumn.isPending}
      />
    </>
  )
}
