import { Cross2Icon } from '@radix-ui/react-icons'
import { type Table } from '@tanstack/react-table'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@workspace/ui/components/button'
import { Input } from '@workspace/ui/components/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select'
import { useDebounce } from 'use-debounce'
import { useEffect, useMemo, useState } from 'react'
import { userTypes } from '../data/data'
import { type UserRole } from '../data/schema'
import { DataTableViewOptions } from './data-table-view-options'

interface DataTableToolbarProps<TData> {
  table: Table<TData>
  search: string | undefined
  role: UserRole | undefined
  setSearch: (val: string | undefined) => void
  setRole: (val: UserRole | undefined) => void
}

export function DataTableToolbar<TData>({
  table,
  search,
  role,
  setSearch,
  setRole,
}: DataTableToolbarProps<TData>) {
  const { user } = useAuth()
  const isAdmin = user?.role?.toUpperCase() === 'ADMIN'
  const roleOptions = isAdmin
    ? userTypes
    : userTypes.filter((type) => type.value !== 'ADMIN')
  const [inputValue, setInputValue] = useState(search ?? '')
  const [debouncedSearch] = useDebounce(inputValue, 300, {
    leading: false,
  })

  useEffect(() => {
    setSearch(debouncedSearch === '' ? undefined : debouncedSearch)
  }, [debouncedSearch, setSearch])

  useEffect(() => {
    setInputValue(search ?? '')
  }, [search])

  const isFiltered = useMemo(() => {
    return Boolean(search?.trim()) || Boolean(role)
  }, [search, role])

  return (
    <div className='flex items-center justify-between'>
      <div className='flex flex-1 flex-col-reverse items-start gap-y-2 sm:flex-row sm:items-center sm:space-x-2'>
        <Input
          placeholder='Rechercher par nom ou email...'
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          className='h-8 w-[150px] lg:w-[250px]'
        />
        <div className='flex gap-x-2'>
          <Select
            value={role ?? 'all'}
            onValueChange={(value) =>
              setRole(value === 'all' ? undefined : (value as UserRole))
            }
          >
            <SelectTrigger className='h-8 w-[150px]'>
              <SelectValue placeholder='Role' />
            </SelectTrigger>
            <SelectContent side='bottom'>
              <SelectItem value='all'>Tous les rôles</SelectItem>
              {roleOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {isFiltered && (
          <Button
            variant='ghost'
            onClick={() => {
              setInputValue('')
              setSearch(undefined)
              setRole(undefined)
            }}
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
