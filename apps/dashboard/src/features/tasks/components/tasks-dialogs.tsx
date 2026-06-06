import { toast } from 'sonner'
import { ConfirmDialog } from '@workspace/ui/components/confirm-dialog'
import { useDeleteTask } from '@/hooks/api/mutation/use-delete-task'
import { TaskDialog, type TaskDialogTask } from '@/features/leads/components/task-dialog'
import { TasksImportDialog } from './tasks-import-dialog'
import { useTasks } from './tasks-provider'

export function TasksDialogs() {
  const { open, setOpen, currentRow, setCurrentRow } = useTasks()
  const deleteTask = useDeleteTask()
  return (
    <>
      <TaskDialog
        key='task-create'
        open={open === 'create'}
        onOpenChange={(nextOpen) => setOpen(nextOpen ? 'create' : null)}
        leadId={null}
      />

      <TasksImportDialog
        key='tasks-import'
        open={open === 'import'}
        onOpenChange={() => setOpen('import')}
      />

      {currentRow && (
        <>
          <TaskDialog
            key={`task-update-${currentRow.id}`}
            open={open === 'update'}
            onOpenChange={(nextOpen) => {
              setOpen(nextOpen ? 'update' : null)
              if (!nextOpen) {
                setTimeout(() => {
                  setCurrentRow(null)
                }, 500)
              }
            }}
            task={currentRow as TaskDialogTask}
            leadId={currentRow.leadId ?? null}
          />

          <ConfirmDialog
            key='task-delete'
            destructive
            open={open === 'delete'}
            onOpenChange={(nextOpen) => {
              setOpen(nextOpen ? 'delete' : null)
              if (!nextOpen) {
                setTimeout(() => {
                  setCurrentRow(null)
                }, 500)
              }
            }}
            handleConfirm={() => {
              deleteTask.mutate(
                { taskId: currentRow.id, leadId: currentRow.leadId ?? null },
                {
                  onSuccess: () => {
                    setOpen(null)
                    setTimeout(() => {
                      setCurrentRow(null)
                    }, 500)
                    toast.success(
                      <div className='flex items-center gap-2'>
                        <span>
                          Tâche <strong>{currentRow.title}</strong> supprimée
                          avec succès !
                        </span>
                      </div>
                    )
                  },
                  onError: () => {
                    setOpen(null)
                    setTimeout(() => {
                      setCurrentRow(null)
                    }, 500)
                  },
                }
              )
            }}
            className='max-w-md'
            title={`Supprimer la tâche : ${currentRow.title} ?`}
            desc={
              <>
                Vous êtes sur le point de supprimer la tâche{' '}
                <strong>{currentRow.title}</strong>. <br />
                Cette action est irréversible.
              </>
            }
            confirmText={deleteTask.isPending ? 'Suppression...' : 'Supprimer'}
            isLoading={deleteTask.isPending}
          />
        </>
      )}
    </>
  )
}
