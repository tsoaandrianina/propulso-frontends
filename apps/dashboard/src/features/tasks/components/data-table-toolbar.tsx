import { Cross2Icon } from '@radix-ui/react-icons'
import { type Table } from '@tanstack/react-table'
import { Button } from '@workspace/ui/components/button'
import { Input } from '@workspace/ui/components/input'
import { useDebounce } from 'use-debounce'
import { useEffect, useMemo, useState } from 'react'
import { DataTableFacetedFilter } from './data-table-faceted-filter'
import { DataTableViewOptions } from './data-table-view-options'

interface DataTableToolbarProps<TData> {
  table: Table<TData>
  searchPlaceholder?: string
  filters?: {
    columnId: string
    title: string
    options: {
      label: string
      value: string
      icon?: React.ComponentType<{ className?: string }>
    }[]
  }[]
}

export function DataTableToolbar<TData>({
  table,
  searchPlaceholder,
  filters = [],
}: DataTableToolbarProps<TData>) {
  const globalFilter = (table.getState().globalFilter as string) ?? ''
  const [inputValue, setInputValue] = useState(globalFilter)
  const [debouncedSearch] = useDebounce(inputValue, 300, {
    leading: false,
  })

  useEffect(() => {
    table.setGlobalFilter(debouncedSearch === '' ? undefined : debouncedSearch)
  }, [debouncedSearch, table])

  useEffect(() => {
    setInputValue(globalFilter)
  }, [globalFilter])

  const isFiltered = useMemo(() => {
    return Boolean(globalFilter.trim()) || table.getState().columnFilters.length > 0
  }, [globalFilter, table])

  const handleReset = () => {
    setInputValue('')
    table.resetColumnFilters()
    table.setGlobalFilter(undefined)
  }

  return (
    <div className='flex items-center justify-between'>
      <div className='flex flex-1 flex-col-reverse items-start gap-y-2 sm:flex-row sm:items-center sm:space-x-2'>
        <Input
          placeholder={searchPlaceholder ?? 'Rechercher...'}
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          className='h-8 w-[150px] lg:w-[250px]'
        />
        <div className='flex gap-x-2'>
          {filters.map((filter) => {
            const column = table.getColumn(filter.columnId)
            if (!column) {
              return null
            }
            return (
              <DataTableFacetedFilter
                key={filter.columnId}
                column={column}
                title={filter.title}
                options={filter.options}
              />
            )
          })}
        </div>
        {isFiltered && (
          <Button
            variant='ghost'
            onClick={handleReset}
            className='h-8 px-2 lg:px-3'
          >
            Restaurer
            <Cross2Icon className='ml-2 h-4 w-4' />
          </Button>
        )}
      </div>
      <DataTableViewOptions table={table} />
    </div>
  )
}
