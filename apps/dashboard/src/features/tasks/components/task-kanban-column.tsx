import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { Droppable, type DraggableProvidedDragHandleProps } from '@hello-pangea/dnd'
import { useInView } from 'react-intersection-observer'
import { Skeleton } from '@workspace/ui/components/skeleton'
import { FaEllipsisV, FaPlus } from 'react-icons/fa'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@workspace/ui/components/dropdown-menu'
import { Button } from '@workspace/ui/components/button'
import type { Task, TaskBoardColumn } from '../data/schema'
import { TaskKanbanCard } from './task-kanban-card'
import { useTaskKanbanStore } from '../stores/task-kanban-store'
import { useInfiniteTasksQuery } from '@/hooks/api/query/use-tasks'
import { useTasks } from './tasks-provider'
import { useUpdateTaskBoardColumn, useDeleteTaskBoardColumn } from '@/hooks/api/mutation/use-task-board-mutations'

interface TaskKanbanColumnProps {
  column: TaskBoardColumn
  dragHandleProps?: DraggableProvidedDragHandleProps | null
}

export function TaskKanbanColumn({ column, dragHandleProps }: TaskKanbanColumnProps) {
  const { draggedTask, draggedFromColumnId } = useTaskKanbanStore()
  const { setOpen } = useTasks()
  const filters = useTaskKanbanStore((state) => state.filters)
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [titleValue, setTitleValue] = useState(column.name)
  const inputRef = useRef<HTMLInputElement>(null)
  const updateColumn = useUpdateTaskBoardColumn()
  const deleteColumn = useDeleteTaskBoardColumn()

  useEffect(() => {
    setTitleValue(column.name)
  }, [column.name])

  useEffect(() => {
    if (isEditingTitle) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [isEditingTitle])

  const commitRename = useCallback(() => {
    const trimmed = titleValue.trim()
    if (trimmed && trimmed !== column.name) {
      updateColumn.mutate({ columnId: column.id, payload: { name: trimmed } })
    } else {
      setTitleValue(column.name)
    }
    setIsEditingTitle(false)
  }, [titleValue, column.name, column.id, updateColumn])

  const handleTitleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') commitRename()
    if (e.key === 'Escape') {
      setTitleValue(column.name)
      setIsEditingTitle(false)
    }
  }

  const {
    tasks,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useInfiniteTasksQuery({
    pageSize: 20,
    filters: {
      filter: filters.searchQuery || undefined,
      taskType: filters.taskType || undefined,
      priority: filters.priority || undefined,
      assignedToMe: filters.assignedToMe || undefined,
      boardColumnId: column.id,
    },
  })

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => task.boardColumnId === column.id)
  }, [tasks, column.id])

  const [sentinelRef, inView] = useInView({
    threshold: 0,
    root: scrollContainerRef.current,
    rootMargin: '120px',
  })

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, [fetchNextPage, hasNextPage, inView, isFetchingNextPage])

  return (
    <div
      className="shrink-0 h-full min-w-[280px] max-w-[280px]"
      data-kanban-column-id={column.id}
    >
      <div className="flex h-full flex-col bg-dark-card rounded-xl border border-dark-border overflow-hidden">
        {/* Column Header */}
        <div
          className="border-b border-dark-border p-4 bg-linear-to-r from-blue-600/10 to-blue-800/10 cursor-grab active:cursor-grabbing"
          {...(dragHandleProps ?? {})}
        >
          <div className="flex items-center justify-between mb-1">
            {isEditingTitle ? (
              <input
                ref={inputRef}
                value={titleValue}
                onChange={(e) => setTitleValue(e.target.value)}
                onBlur={commitRename}
                onKeyDown={handleTitleKeyDown}
                aria-label="Nom de la colonne"
                className="font-semibold text-lg bg-transparent border-b border-blue-500 outline-none w-full text-white"
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <h3
                className="font-semibold text-lg cursor-text hover:text-blue-400 transition-colors"
                onClick={(e) => {
                  e.stopPropagation()
                  setIsEditingTitle(true)
                }}
              >
                {titleValue}
              </h3>
            )}
            <div className="ml-2 flex items-center gap-1 shrink-0">
              <span className="px-2 py-1 rounded-full text-xs font-bold bg-white/10">
                {filteredTasks.length}
              </span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0 text-dark-text-secondary hover:text-white"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <FaEllipsisV className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-dark-bg border-dark-border">
                  <DropdownMenuItem onClick={() => setOpen('create')}>
                    <FaPlus className="mr-2 h-3 w-3" />
                    Ajouter une tâche
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-dark-border" />
                  <DropdownMenuItem
                    className="text-red-400 focus:text-red-400"
                    onClick={() => deleteColumn.mutate(column.id)}
                  >
                    Supprimer
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Droppable Area */}
        <Droppable droppableId={String(column.id)} type="task">
          {(provided, snapshot) => (
            <div
              ref={(node) => {
                scrollContainerRef.current = node
                provided.innerRef(node)
              }}
              {...provided.droppableProps}
              className={`flex min-h-0 flex-1 flex-col p-3 overflow-y-auto no-scrollbar ${
                (draggedTask && draggedFromColumnId !== column.id) || snapshot.isDraggingOver
                  ? 'bg-blue-500/5 border-2 border-dashed border-blue-500/30 rounded-lg'
                  : ''
              }`}
            >
              {isLoading && filteredTasks.length === 0 ? (
                <div className="space-y-4 pb-6">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <div
                      key={index}
                      className="rounded-lg border border-dark-border bg-dark-bg/40 p-4"
                    >
                      <Skeleton className="h-4 w-3/5" />
                      <div className="mt-4 space-y-2">
                        <Skeleton className="h-3 w-full" />
                        <Skeleton className="h-3 w-4/5" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {filteredTasks.map((task, index) => (
                    <TaskKanbanCard key={task.id} task={task} index={index} />
                  ))}
                </div>
              )}
              {provided.placeholder}
              <div ref={sentinelRef} className="h-1 w-full" />
              {isFetchingNextPage && (
                <div className="py-2 text-xs text-dark-text-secondary">
                  Chargement...
                </div>
              )}
            </div>
          )}
        </Droppable>

        {/* Add Task Button */}
        <div className="p-3 border-t border-dark-border">
          <button
            type="button"
            onClick={() => setOpen('create')}
            className="w-full cursor-pointer bg-dark-bg border border-dashed border-dark-border py-2 rounded-lg text-sm transition-all text-dark-text-secondary hover:text-white hover:border-blue-500/50"
          >
            <FaPlus className="mr-2 inline" />
            Ajouter une tâche
          </button>
        </div>
      </div>
    </div>
  )
}
