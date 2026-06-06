import { Header } from '@/components/layout/header'
import { Button } from '@workspace/ui/components/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@workspace/ui/components/tooltip'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select'
import { Cross2Icon } from '@radix-ui/react-icons'
import type { Table } from '@tanstack/react-table'
import { useDebounce } from 'use-debounce'
import { useEffect, useMemo, useState } from 'react'
import { FaFilter, FaSearch, FaExclamationTriangle } from 'react-icons/fa'
import { priorities, taskTypes } from '../data/data'
import type { Task } from '../data/schema'

interface TasksHeaderProps {
  table: Table<Task>
}

const ALL_OPTION = '__all__'

export function TasksHeader({ table }: TasksHeaderProps) {
  const globalFilter = (table.getState().globalFilter as string) ?? ''
  const [searchValue, setSearchValue] = useState(globalFilter)
  const [debouncedSearch] = useDebounce(searchValue, 500, { leading: false })

  const taskTypeColumn = table.getColumn('taskType')
  const priorityColumn = table.getColumn('priority')

  const selectedTaskType = useMemo(() => {
    const value = taskTypeColumn?.getFilterValue()
    return Array.isArray(value) && value.length > 0 ? value[0] : ALL_OPTION
  }, [taskTypeColumn])

  const selectedPriority = useMemo(() => {
    const value = priorityColumn?.getFilterValue()
    return Array.isArray(value) && value.length > 0 ? value[0] : ALL_OPTION
  }, [priorityColumn])

  useEffect(() => {
    table.setGlobalFilter(debouncedSearch === '' ? undefined : debouncedSearch)
  }, [debouncedSearch, table])

  useEffect(() => {
    setSearchValue(globalFilter)
  }, [globalFilter])

  const handleReset = () => {
    setSearchValue('')
    table.resetColumnFilters()
    table.setGlobalFilter(undefined)
  }

  const isFiltered = Boolean(globalFilter.trim()) || table.getState().columnFilters.length > 0

  return (
    <Header className='bg-dark-card border-b border-dark-border px-8 py-4 h-auto sticky top-0 z-50'>
      <div className='flex items-center justify-between w-full'>
        <div>
          <h1 className='text-2xl font-bold'>Tâches</h1>
          <p className='text-sm text-dark-text-secondary'>
            Voici la liste de vos tâches pour ce mois-ci.
          </p>
        </div>
        <div className='flex items-center space-x-4'>
          <div className='relative'>
            <input
              type='text'
              placeholder='Rechercher une tâche...'
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              className='bg-dark-bg border border-dark-border rounded-lg px-4 py-2 pl-10 w-80 focus:outline-none focus:border-blue-500 text-dark-text-primary'
            />
            <FaSearch className='inline absolute left-3 top-1/2 -translate-y-1/2 text-dark-text-secondary' />
          </div>
          <div className='flex items-center space-x-2 bg-dark-bg border border-dark-border rounded-lg px-4 py-2'>
            <FaFilter className='inline text-blue-400' />
            <Select
              value={selectedTaskType}
              onValueChange={(value) =>
                taskTypeColumn?.setFilterValue(
                  value === ALL_OPTION ? undefined : [value]
                )
              }
            >
              <SelectTrigger className='h-auto! w-32 min-w-0 border-none bg-dark-card! px-0 py-0 text-sm text-dark-text-primary shadow-none hover:bg-transparent focus:ring-0'>
                <SelectValue placeholder='Tous types' className='truncate' />
              </SelectTrigger>
              <SelectContent className='bg-dark-bg border-dark-border'>
                <SelectItem value={ALL_OPTION}>Tous types</SelectItem>
                {taskTypes.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className='flex items-center space-x-2 bg-dark-bg border border-dark-border rounded-lg px-4 py-2'>
            <FaExclamationTriangle className='inline text-orange-400' />
            <Select
              value={selectedPriority}
              onValueChange={(value) =>
                priorityColumn?.setFilterValue(
                  value === ALL_OPTION ? undefined : [value]
                )
              }
            >
              <SelectTrigger className='h-auto! w-32 min-w-0 border-none bg-dark-card! px-0 py-0 text-sm text-dark-text-primary shadow-none hover:bg-transparent focus:ring-0'>
                <SelectValue placeholder='Toutes priorités' className='truncate' />
              </SelectTrigger>
              <SelectContent className='bg-dark-bg border-dark-border'>
                <SelectItem value={ALL_OPTION}>Toutes priorités</SelectItem>
                {priorities.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {isFiltered && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant='ghost'
                  onClick={handleReset}
                  className='h-10 w-10 p-0 text-dark-text-secondary hover:text-white'
                  aria-label='Restaurer les filtres'
                >
                  <Cross2Icon className='h-4 w-4' />
                </Button>
              </TooltipTrigger>
              <TooltipContent side='bottom'>Restaurer</TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
    </Header>
  )
}
