import { Header } from '@/components/layout/header'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@workspace/ui/components/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@workspace/ui/components/tooltip'
import { Cross2Icon } from '@radix-ui/react-icons'
import { useDebounce } from 'use-debounce'
import { useEffect, useMemo, useState } from 'react'
import { FaFilter, FaSearch } from 'react-icons/fa'
import { userTypes } from '../data/data'
import { type UserRole } from '../data/schema'
import { UsersPrimaryButtons } from './users-primary-buttons'

interface UsersHeaderProps {
  search: string | undefined
  setSearch: (val: string | undefined) => void
  role: UserRole | undefined
  setRole: (val: UserRole | undefined) => void
}

export function UsersHeader({ search, setSearch, role, setRole }: UsersHeaderProps) {
  const { user } = useAuth()
  const isAdmin = user?.role?.toUpperCase() === 'ADMIN'
  const roleOptions = isAdmin
    ? userTypes
    : userTypes.filter((type) => type.value !== 'ADMIN')
  const [searchValue, setSearchValue] = useState(search ?? '')
  const [debouncedSearch] = useDebounce(searchValue, 300, { leading: false })

  useEffect(() => {
    setSearch(debouncedSearch === '' ? undefined : debouncedSearch)
  }, [debouncedSearch, setSearch])

  useEffect(() => {
    setSearchValue(search ?? '')
  }, [search])

  const isFiltered = useMemo(() => {
    return Boolean(search?.trim()) || Boolean(role)
  }, [search, role])

  const handleReset = () => {
    setSearchValue('')
    setSearch(undefined)
    setRole(undefined)
  }

  return (
    <Header className="bg-dark-card border-b border-dark-border px-8 py-4 h-auto sticky top-0 z-50">
      <div className="flex items-center justify-between w-full gap-6">
        <div>
          <h1 className="text-2xl font-bold">Liste des utilisateurs</h1>
          <p className="text-sm text-dark-text-secondary">
            Gérez vos utilisateurs et leurs rôles ici.
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher par nom ou email..."
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              className="bg-dark-bg border border-dark-border rounded-lg px-4 py-2 pl-10 w-80 focus:outline-none focus:border-blue-500 text-dark-text-primary"
            />
            <FaSearch className="inline absolute left-3 top-1/2 -translate-y-1/2 text-dark-text-secondary" />
          </div>
          <div className="flex items-center space-x-2 bg-dark-bg border border-dark-border rounded-lg px-4 py-2">
            <FaFilter className="inline text-blue-400" />
            <Select
              value={role ?? 'all'}
              onValueChange={(value) =>
                setRole(value === 'all' ? undefined : (value as UserRole))
              }
            >
              <SelectTrigger className="h-auto! w-44 min-w-0 border-none bg-dark-card! px-0 py-0 text-sm text-dark-text-primary shadow-none hover:bg-transparent focus:ring-0">
                <SelectValue placeholder="Tous les rôles" className="truncate" />
              </SelectTrigger>
              <SelectContent className="bg-dark-bg border-dark-border">
                <SelectItem value="all">Tous les rôles</SelectItem>
                {roleOptions.map((option) => (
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
                  className="h-10 w-10 p-0"
                  aria-label="Restaurer"
                >
                  <Cross2Icon className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Restaurer</TooltipContent>
            </Tooltip>
          )}
          <UsersPrimaryButtons />
        </div>
      </div>
    </Header>
  )
}
