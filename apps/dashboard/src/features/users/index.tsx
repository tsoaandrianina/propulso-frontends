import { Main } from '@/components/layout/main'
import { useInfiniteUsersQuery } from '@/hooks/api/query/use-users'
import { columns } from './components/users-columns'
import { UsersDialogs } from './components/users-dialogs'
import { UsersHeader } from './components/users-header'
import { UsersTable } from './components/users-table'
import UsersProvider from './context/users-context'
import { useEffect, useRef, useState } from 'react'

export default function Users() {
  const [hasScrolled, setHasScrolled] = useState(false)
  const listRef = useRef<HTMLDivElement | null>(null)
  const loadMoreRef = useRef<HTMLDivElement | null>(null)

  const {
    users,
    isLoading,
    isFetching,
    isError,
    search,
    role,
    fetchNextPage,
    hasNextPage,
    setSearch,
    setRole,
  } = useInfiniteUsersQuery({ pageSize: 20 })

  useEffect(() => {
    if (!hasNextPage || isFetching || !hasScrolled) {
      return
    }
    const root = listRef.current
    const target = loadMoreRef.current
    if (!root || !target) {
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          fetchNextPage()
        }
      },
      { root, rootMargin: '0px', threshold: 0.1 }
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [fetchNextPage, hasNextPage, isFetching, hasScrolled])

  useEffect(() => {
    setHasScrolled(false)
    if (listRef.current) {
      listRef.current.scrollTop = 0
    }
  }, [search, role])

  return (
    <UsersProvider>
      <UsersHeader search={search} setSearch={setSearch} role={role} setRole={setRole} />

      <Main className="p-8 overflow-hidden flex flex-col gap-4">
        <div
          ref={listRef}
          className='flex-1 min-h-0 overflow-y-auto no-scrollbar py-1 lg:flex-row lg:space-y-0 lg:space-x-12'
          onScroll={(event) => {
            if (!hasScrolled && event.currentTarget.scrollTop > 0) {
              setHasScrolled(true)
            }
          }}
        >
          <UsersTable
            data={users}
            columns={columns}
            isLoading={isLoading}
            isError={isError}
          />
          <div ref={loadMoreRef} />
          {isFetching && !isLoading && (
            <div className="text-xs text-dark-text-secondary py-4">
              Chargement...
            </div>
          )}
          {!hasNextPage && users.length > 0 && (
            <div className="text-xs text-dark-text-secondary py-4">
              Tous les utilisateurs sont chargés.
            </div>
          )}
        </div>
      </Main>

      <UsersDialogs />
    </UsersProvider>
  )
}
