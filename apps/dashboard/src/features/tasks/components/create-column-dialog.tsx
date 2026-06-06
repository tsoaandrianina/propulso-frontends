import { useState } from 'react'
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
import { useTaskKanbanStore } from '../stores/task-kanban-store'
import { useCreateTaskBoardColumn } from '@/hooks/api/mutation/use-task-board-mutations'

export function CreateColumnDialog() {
  const { isCreateColumnDialogOpen, setCreateColumnDialogOpen } =
    useTaskKanbanStore()
  const [name, setName] = useState('')
  const createColumn = useCreateTaskBoardColumn()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    createColumn.mutate(
      { name: name.trim() },
      {
        onSuccess: () => {
          toast.success(`Colonne "${name}" créée avec succès`)
          setName('')
          setCreateColumnDialogOpen(false)
        },
      }
    )
  }

  return (
    <Dialog
      open={isCreateColumnDialogOpen}
      onOpenChange={setCreateColumnDialogOpen}
    >
      <DialogContent className="bg-dark-card border-dark-border sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Ajouter une colonne</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="column-name">Nom</Label>
              <Input
                id="column-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: À faire, En cours, Terminé..."
                className="bg-dark-bg border-dark-border"
                autoFocus
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setCreateColumnDialogOpen(false)}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={!name.trim() || createColumn.isPending}>
              {createColumn.isPending ? 'Création...' : 'Créer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
