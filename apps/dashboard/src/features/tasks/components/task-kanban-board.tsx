import {
  DragDropContext,
  Droppable,
  Draggable,
  type DropResult,
  type DragUpdate,
} from '@hello-pangea/dnd'
import { useEffect, useRef, useState } from 'react'
import { FaPlus } from 'react-icons/fa'
import { Skeleton } from '@workspace/ui/components/skeleton'
import { TaskKanbanColumn } from './task-kanban-column'
import { useTaskKanbanStore } from '../stores/task-kanban-store'
import { useTaskBoardColumnsQuery } from '@/hooks/api/query/use-task-board'
import { useMoveTaskToColumn, useReorderTaskBoardColumns } from '@/hooks/api/mutation/use-task-board-mutations'
import { CreateColumnDialog } from './create-column-dialog'
import { EditColumnDialog } from './edit-column-dialog'

export function TaskKanbanBoard() {
  const boardRef = useRef<HTMLDivElement>(null)
  const lastClientXRef = useRef<number | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const { setDraggedTask, setColumns, setCreateColumnDialogOpen } =
    useTaskKanbanStore()
  const columns = useTaskKanbanStore((state) => state.columns)
  const moveTaskMutation = useMoveTaskToColumn()
  const reorderColumnsMutation = useReorderTaskBoardColumns()

  const { columns: fetchedColumns, isLoading } = useTaskBoardColumnsQuery()

  useEffect(() => {
    if (fetchedColumns.length > 0) {
      setColumns(fetchedColumns)
    }
  }, [fetchedColumns, setColumns])

  const handleDragStart = () => {
    setIsDragging(true)
  }

  const handleDragUpdate = (_update: DragUpdate) => {
    // Auto-scroll handled by the useEffect below
  }

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId, type } = result

    if (!destination) {
      setDraggedTask(null, null)
      setIsDragging(false)
      return
    }

    if (source.index === destination.index && source.droppableId === destination.droppableId) {
      setDraggedTask(null, null)
      setIsDragging(false)
      return
    }

    if (type === 'column') {
      const reordered = Array.from(columns)
      const [moved] = reordered.splice(source.index, 1)
      reordered.splice(destination.index, 0, moved)
      setColumns(reordered)
      reorderColumnsMutation.mutate(reordered.map((c) => c.id))
      setIsDragging(false)
      return
    }

    const destinationColumnId = Number(destination.droppableId)

    moveTaskMutation.mutate({
      taskId: Number(draggableId),
      boardColumnId: destinationColumnId,
      position: destination.index,
    })

    setDraggedTask(null, null)
    setIsDragging(false)
  }

  // Auto-scroll when dragging near edges
  useEffect(() => {
    if (!isDragging) return

    const container = boardRef.current
    if (!container) return

    const threshold = 80
    const maxSpeed = 16

    const handleMouseMove = (event: MouseEvent) => {
      lastClientXRef.current = event.clientX
    }

    let rafId = 0
    const tick = () => {
      if (!container || !isDragging) return
      const clientX = lastClientXRef.current
      if (clientX != null) {
        const rect = container.getBoundingClientRect()
        const leftDistance = clientX - rect.left
        const rightDistance = rect.right - clientX

        if (leftDistance < threshold) {
          const speed = Math.min(
            maxSpeed,
            Math.ceil((threshold - leftDistance) / 4)
          )
          container.scrollLeft -= speed
        } else if (rightDistance < threshold) {
          const speed = Math.min(
            maxSpeed,
            Math.ceil((threshold - rightDistance) / 4)
          )
          container.scrollLeft += speed
        }
      }
      rafId = window.requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.cancelAnimationFrame(rafId)
      lastClientXRef.current = null
    }
  }, [isDragging])

  return (
    <>
      <DragDropContext
        onDragStart={handleDragStart}
        onDragUpdate={handleDragUpdate}
        onDragEnd={handleDragEnd}
      >
        <main className="flex flex-1 min-h-0 flex-col p-6 no-scrollbar pb-6">
          <div
            ref={boardRef}
            className="flex flex-1 min-h-0 w-full items-stretch space-x-4 overflow-x-auto overflow-y-hidden"
          >
            {isLoading && (
              <div className="flex items-stretch space-x-4">
                {Array.from({ length: 7 }).map((_, i) => (
                  <div key={i} className="shrink-0 h-full min-w-[280px] max-w-[280px]">
                    <div className="flex h-full flex-col bg-dark-card rounded-xl border border-dark-border overflow-hidden">
                      <div className="border-b border-dark-border p-4 bg-linear-to-r from-blue-600/10 to-blue-800/10">
                        <div className="flex items-center justify-between mb-1">
                          <Skeleton className="h-5 w-32" />
                          <Skeleton className="h-6 w-8 rounded-full" />
                        </div>
                      </div>
                      <div className="flex flex-1 flex-col gap-3 p-3">
                        {Array.from({ length: 4 }).map((_, j) => (
                          <div key={j} className="rounded-lg border border-dark-border bg-dark-bg/40 p-4">
                            <Skeleton className="h-4 w-3/5 mb-3" />
                            <Skeleton className="h-3 w-full mb-2" />
                            <Skeleton className="h-3 w-4/5" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <Droppable droppableId="board" type="column" direction="horizontal">
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="flex items-stretch space-x-4"
                >
                  {columns.map((column, index) => (
                    <Draggable key={column.id} draggableId={`col-${column.id}`} index={index}>
                      {(draggable) => (
                        <div
                          ref={draggable.innerRef}
                          {...draggable.draggableProps}
                        >
                          <TaskKanbanColumn
                            column={column}
                            dragHandleProps={draggable.dragHandleProps}
                          />
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>

            {/* Add Column Button */}
            {!isLoading && <div className="shrink-0 h-full min-w-[280px] max-w-[280px]">
              <button
                type="button"
                onClick={() => setCreateColumnDialogOpen(true)}
                className="flex h-full w-full items-center justify-center rounded-xl border-2 border-dashed border-dark-border bg-dark-card/50 text-dark-text-secondary hover:text-white hover:border-blue-500/50 transition-all cursor-pointer"
              >
                <div className="flex flex-col items-center gap-2">
                  <FaPlus className="h-6 w-6" />
                  <span className="text-sm font-medium">Ajouter une colonne</span>
                </div>
              </button>
            </div>}
          </div>
        </main>
      </DragDropContext>

      <CreateColumnDialog />
      <EditColumnDialog />
    </>
  )
}
