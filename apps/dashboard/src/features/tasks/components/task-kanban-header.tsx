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
import { useDebounce } from 'use-debounce'
import { useEffect, useState } from 'react'
import { FaFilter, FaPlus, FaSearch, FaExclamationTriangle } from 'react-icons/fa'
import { priorities, taskTypes } from '../data/data'
import { useTaskKanbanStore } from '../stores/task-kanban-store'
import { useTasks } from './tasks-provider'

const ALL_OPTION = '__all__'

export function TaskKanbanHeader() {
  const { filters, setFilters } = useTaskKanbanStore()
  const { setOpen } = useTasks()
  const [searchValue, setSearchValue] = useState(filters.searchQuery)
  const [debouncedSearch] = useDebounce(searchValue, 500, { leading: false })

  useEffect(() => {
    setFilters({ searchQuery: debouncedSearch })
  }, [debouncedSearch, setFilters])

  const handleReset = () => {
    setSearchValue('')
    setFilters({
      searchQuery: '',
      taskType: null,
      priority: null,
      assignedToMe: false,
    })
  }

  const isFiltered =
    Boolean(filters.searchQuery.trim()) ||
    filters.taskType !== null ||
    filters.priority !== null ||
    filters.assignedToMe

  return (
    <Header className="bg-dark-card border-b border-dark-border px-8 py-4 h-auto sticky top-0 z-50">
      <div className="flex items-center justify-between w-full">
        <div>
          <h1 className="text-2xl font-bold">Tâches</h1>
          <p className="text-sm text-dark-text-secondary">
            Gérez vos tâches sur le tableau kanban.
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher une tâche..."
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              className="bg-dark-bg border border-dark-border rounded-lg px-4 py-2 pl-10 w-80 focus:outline-none focus:border-blue-500 text-dark-text-primary"
            />
            <FaSearch className="inline absolute left-3 top-1/2 -translate-y-1/2 text-dark-text-secondary" />
          </div>
          <div className="flex items-center space-x-2 bg-dark-bg border border-dark-border rounded-lg px-4 py-2">
            <FaFilter className="inline text-blue-400" />
            <Select
              value={filters.taskType ?? ALL_OPTION}
              onValueChange={(value) =>
                setFilters({
                  taskType: value === ALL_OPTION ? null : value,
                })
              }
            >
              <SelectTrigger className="h-auto! w-32 min-w-0 border-none bg-dark-card! px-0 py-0 text-sm text-dark-text-primary shadow-none hover:bg-transparent focus:ring-0">
                <SelectValue placeholder="Tous types" className="truncate" />
              </SelectTrigger>
              <SelectContent className="bg-dark-bg border-dark-border">
                <SelectItem value={ALL_OPTION}>Tous types</SelectItem>
                {taskTypes.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center space-x-2 bg-dark-bg border border-dark-border rounded-lg px-4 py-2">
            <FaExclamationTriangle className="inline text-orange-400" />
            <Select
              value={filters.priority ?? ALL_OPTION}
              onValueChange={(value) =>
                setFilters({
                  priority: value === ALL_OPTION ? null : value,
                })
              }
            >
              <SelectTrigger className="h-auto! w-32 min-w-0 border-none bg-dark-card! px-0 py-0 text-sm text-dark-text-primary shadow-none hover:bg-transparent focus:ring-0">
                <SelectValue
                  placeholder="Toutes priorités"
                  className="truncate"
                />
              </SelectTrigger>
              <SelectContent className="bg-dark-bg border-dark-border">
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
                  variant="ghost"
                  onClick={handleReset}
                  className="h-10 w-10 p-0 text-dark-text-secondary hover:text-white"
                  aria-label="Restaurer les filtres"
                >
                  <Cross2Icon className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Restaurer</TooltipContent>
            </Tooltip>
          )}
          <Button
            onClick={() => setOpen('create')}
            className="bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
          >
            <FaPlus className="mr-2 h-3 w-3" />
            Tâche
          </Button>
        </div>
      </div>
    </Header>
  )
}
