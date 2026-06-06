import { type ColumnDef } from '@tanstack/react-table'
import { Checkbox } from '@workspace/ui/components/checkbox'
import { DataTableColumnHeader } from './data-table-column-header'
import { priorities, taskTypes } from '../data/data'
import { type Task } from '../data/schema'
import { DataTableRowActions } from './data-table-row-actions'

export const tasksColumns: ColumnDef<Task>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label='Select all'
        className='translate-y-[2px]'
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label='Select row'
        className='translate-y-[2px]'
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'title',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Titre' />
    ),
    meta: {
      className: 'ps-1 w-[240px] max-w-[240px]',
    },
    cell: ({ row }) => (
      <div className='ps-3'>
        <span className='block truncate font-medium max-w-[220px]'>
          {row.getValue('title')}
        </span>
      </div>
    ),
  },
  {
    accessorKey: 'taskType',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Type' />
    ),
    meta: { className: 'ps-3' },
    cell: ({ row }) => {
      const taskType = taskTypes.find(
        (type) => type.value === row.getValue('taskType')
      )

      return <span>{taskType?.label ?? row.getValue('taskType')}</span>
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: 'priority',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Priorité' />
    ),
    meta: { className: 'ps-3' },
    cell: ({ row }) => {
      const priority = priorities.find(
        (priority) => priority.value === row.getValue('priority')
      )

      return priority ? (
        <div className='flex items-center gap-2'>
          {priority.icon && (
            <priority.icon className='size-4 text-muted-foreground' />
          )}
          <span>{priority.label}</span>
        </div>
      ) : (
        <span>{row.getValue('priority')}</span>
      )
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: 'scheduledDate',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Planifiée' />
    ),
    meta: { className: 'ps-3' },
    cell: ({ row }) => {
      const value = row.getValue('scheduledDate')
      if (!value || typeof value !== 'string') {
        return <span>-</span>
      }
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) {
        return <span>{value}</span>
      }
      return (
        <span>
          {new Intl.DateTimeFormat('fr-FR', {
            dateStyle: 'short',
            timeStyle: 'short',
          }).format(date)}
        </span>
      )
    },
  },
  {
    accessorKey: 'reminderDate',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Rappel' />
    ),
    meta: { className: 'ps-3' },
    cell: ({ row }) => {
      const value = row.getValue('reminderDate')
      if (!value || typeof value !== 'string') {
        return <span>-</span>
      }
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) {
        return <span>{value}</span>
      }
      return (
        <span>
          {new Intl.DateTimeFormat('fr-FR', {
            dateStyle: 'short',
            timeStyle: 'short',
          }).format(date)}
        </span>
      )
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => <DataTableRowActions row={row} />,
  },
]
