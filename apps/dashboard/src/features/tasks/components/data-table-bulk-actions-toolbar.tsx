import { type Table } from '@tanstack/react-table'
import { type ReactNode } from 'react'
import { cn } from '@workspace/ui/lib/utils'

interface DataTableBulkActionsProps<TData> {
  table: Table<TData>
  entityName?: string
  className?: string
  children: ReactNode
}

export function DataTableBulkActions<TData>({
  table,
  entityName = 'item',
  className,
  children,
}: DataTableBulkActionsProps<TData>) {
  const selectedCount = table.getFilteredSelectedRowModel().rows.length

  if (!selectedCount) {
    return null
  }

  const label = selectedCount > 1 ? `${entityName}s` : entityName

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/40 px-3 py-2',
        className
      )}
    >
      <div className='text-sm text-muted-foreground'>
        {selectedCount} {label} sélectionné{selectedCount > 1 ? 's' : ''}
      </div>
      <div className='flex flex-wrap items-center gap-2'>{children}</div>
    </div>
  )
}
