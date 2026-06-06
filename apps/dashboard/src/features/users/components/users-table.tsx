import {
  type ColumnDef,
  type RowData,
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@workspace/ui/components/table'
import { Skeleton } from '@workspace/ui/components/skeleton'
import React, { useState } from 'react'
import { type User } from '../data/schema'
import { cn } from '@workspace/ui/lib/utils'

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    className: string
  }
}

interface DataTableProps {
  columns: ColumnDef<User>[]
  data: User[]
  isLoading: boolean
  isError: boolean
}

export function UsersTable({
  columns,
  data,
  isLoading,
  isError,
}: DataTableProps) {
  const [rowSelection, setRowSelection] = useState({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [sorting, setSorting] = useState<SortingState>([])

  const tableData = React.useMemo(
    () => (isLoading ? Array(20).fill({}) : data || []),
    [isLoading, data]
  )

  const tableColumns = React.useMemo(
    () =>
      isLoading
        ? columns.map((column) => ({
            ...column,
            Cell: <Skeleton />,
          }))
        : columns,
    [isLoading, columns]
  )

  const table = useReactTable({
    data: tableData,
    columns: tableColumns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  })

  if (isError) {
    return (
      <div className='space-y-4'>
        <div className='text-center text-red-500'>
          Erreur lors du chargement des données.
          <button
            onClick={() => window.location.reload()}
            className='ml-2 underline'
          >
            Réessayer
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className='space-y-4'>
      <section className='bg-dark-card rounded-xl border border-dark-border overflow-hidden'>
        <div className='overflow-x-auto'>
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow
                  key={headerGroup.id}
                  className='group/row border-b border-dark-border bg-dark-bg'
                >
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead
                        key={header.id}
                        colSpan={header.colSpan}
                        className={cn(
                          'h-auto p-4 text-xs font-semibold text-dark-text-secondary uppercase tracking-wider',
                          header.column.columnDef.meta?.className ?? ''
                        )}
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    )
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody className='divide-y divide-dark-border'>
              {isLoading ? (
                Array.from({ length: 20 }, (_, index) => (
                  <TableRow key={`skeleton-${index}`} className='h-12'>
                    {columns.map((column, colIndex) => {
                      const isCheckbox = column.id === 'select'
                      return (
                        <TableCell
                          key={`${column.id ?? 'col'}-${colIndex}`}
                          className={cn('p-4', column.meta?.className ?? '')}
                        >
                          {isCheckbox ? (
                            <div className='flex h-6 items-center'>
                              <Skeleton className='h-4 w-4' />
                            </div>
                          ) : (
                            <Skeleton className='h-6 w-24' />
                          )}
                        </TableCell>
                      )
                    })}
                  </TableRow>
                ))
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && 'selected'}
                    className='group/row h-12 border-dark-border hover:bg-dark-bg/40'
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cn('p-4', cell.column.columnDef.meta?.className ?? '')}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow className='h-12'>
                  <TableCell
                    colSpan={columns.length}
                    className='h-24 text-center text-dark-text-secondary'
                  >
                    Aucun résultat trouvé.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  )
}
