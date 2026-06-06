import { useState } from 'react'
import { type Table } from '@tanstack/react-table'
import { Trash2, CircleArrowUp, ArrowUpDown, Download } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@workspace/ui/components/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@workspace/ui/components/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@workspace/ui/components/tooltip'
import { priorities, taskTypes } from '../data/data'
import { type Task } from '../data/schema'
import { DataTableBulkActions as BulkActionsToolbar } from './data-table-bulk-actions-toolbar'
import { TasksMultiDeleteDialog } from './tasks-multi-delete-dialog'

type DataTableBulkActionsProps<TData> = {
  table: Table<TData>
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export function DataTableBulkActions<TData>({
  table,
}: DataTableBulkActionsProps<TData>) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const selectedRows = table.getFilteredSelectedRowModel().rows

  const handleBulkTaskTypeChange = (taskType: string) => {
    const selectedTasks = selectedRows.map((row) => row.original as Task)
    toast.promise(delay(2000), {
      loading: 'Mise à jour du type...',
      success: () => {
        table.resetRowSelection()
        return `Type mis à jour pour ${selectedTasks.length} tâche${selectedTasks.length > 1 ? 's' : ''}.`
      },
      error: 'Erreur',
    })
    table.resetRowSelection()
  }

  const handleBulkPriorityChange = (priority: string) => {
    const selectedTasks = selectedRows.map((row) => row.original as Task)
    toast.promise(delay(2000), {
      loading: 'Mise à jour de la priorité...',
      success: () => {
        table.resetRowSelection()
        return `Priorité mise à jour pour ${selectedTasks.length} tâche${selectedTasks.length > 1 ? 's' : ''}.`
      },
      error: 'Erreur',
    })
    table.resetRowSelection()
  }

  const handleBulkExport = () => {
    const selectedTasks = selectedRows.map((row) => row.original as Task)
    toast.promise(delay(2000), {
      loading: 'Export des tâches...',
      success: () => {
        table.resetRowSelection()
        return `${selectedTasks.length} tâche${selectedTasks.length > 1 ? 's' : ''} exportée${selectedTasks.length > 1 ? 's' : ''} en CSV.`
      },
      error: 'Erreur',
    })
    table.resetRowSelection()
  }

  return (
    <>
      <BulkActionsToolbar table={table} entityName='tâche'>
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='outline'
                  size='icon'
                  className='size-8'
                  aria-label='Mettre à jour le type'
                  title='Mettre à jour le type'
                >
                  <CircleArrowUp />
                  <span className='sr-only'>Mettre à jour le type</span>
                </Button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent>
              <p>Mettre à jour le type</p>
            </TooltipContent>
          </Tooltip>
          <DropdownMenuContent sideOffset={14}>
            {taskTypes.map((taskType) => (
              <DropdownMenuItem
                key={taskType.value}
                defaultValue={taskType.value}
                onClick={() => handleBulkTaskTypeChange(taskType.value)}
              >
                {taskType.icon && (
                  <taskType.icon className='size-4 text-muted-foreground' />
                )}
                {taskType.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='outline'
                  size='icon'
                  className='size-8'
                  aria-label='Mettre à jour la priorité'
                  title='Mettre à jour la priorité'
                >
                  <ArrowUpDown />
                  <span className='sr-only'>Mettre à jour la priorité</span>
                </Button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent>
              <p>Mettre à jour la priorité</p>
            </TooltipContent>
          </Tooltip>
          <DropdownMenuContent sideOffset={14}>
            {priorities.map((priority) => (
              <DropdownMenuItem
                key={priority.value}
                defaultValue={priority.value}
                onClick={() => handleBulkPriorityChange(priority.value)}
              >
                {priority.icon && (
                  <priority.icon className='size-4 text-muted-foreground' />
                )}
                {priority.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant='outline'
              size='icon'
              onClick={() => handleBulkExport()}
              className='size-8'
              aria-label='Exporter les tâches'
              title='Exporter les tâches'
            >
              <Download />
              <span className='sr-only'>Exporter les tâches</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Exporter les tâches</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant='destructive'
              size='icon'
              onClick={() => setShowDeleteConfirm(true)}
              className='size-8'
              aria-label='Supprimer les tâches sélectionnées'
              title='Supprimer les tâches sélectionnées'
            >
              <Trash2 />
              <span className='sr-only'>Supprimer les tâches sélectionnées</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Supprimer les tâches sélectionnées</p>
          </TooltipContent>
        </Tooltip>
      </BulkActionsToolbar>

      <TasksMultiDeleteDialog
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        table={table}
      />
    </>
  )
}
