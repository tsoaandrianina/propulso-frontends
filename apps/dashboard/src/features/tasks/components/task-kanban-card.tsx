import { useMemo } from 'react'
import { Draggable } from '@hello-pangea/dnd'
import { FaCalendarCheck, FaExclamationTriangle } from 'react-icons/fa'
import { ArrowDown, ArrowRight, ArrowUp } from 'lucide-react'
import type { Task } from '../data/schema'
import styles from './kanban.module.css'
import { useTasks } from './tasks-provider'

interface TaskKanbanCardProps {
  task: Task
  index: number
}

const priorityConfig: Record<string, { icon: React.ReactNode; color: string }> = {
  Élevé: {
    icon: <ArrowUp className="h-3 w-3" />,
    color: 'bg-red-500/20 text-red-400',
  },
  Moyen: {
    icon: <ArrowRight className="h-3 w-3" />,
    color: 'bg-orange-500/20 text-orange-400',
  },
  Faible: {
    icon: <ArrowDown className="h-3 w-3" />,
    color: 'bg-blue-500/20 text-blue-400',
  },
}

const taskTypeConfig: Record<string, string> = {
  Appel: 'bg-green-500/20 text-green-400',
  'E-mail': 'bg-purple-500/20 text-purple-400',
  'À faire': 'bg-cyan-500/20 text-cyan-400',
}

export function TaskKanbanCard({ task, index }: TaskKanbanCardProps) {
  const { setOpen, setCurrentRow } = useTasks()
  const priority = priorityConfig[task.priority ?? '']
  const typeColor = taskTypeConfig[task.taskType ?? ''] ?? 'bg-gray-500/20 text-gray-400'

  const scheduledDateLabel = useMemo(() => {
    if (!task.scheduledDate) return null
    return new Date(task.scheduledDate).toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    })
  }, [task.scheduledDate])

  const isOverdue = useMemo(() => {
    if (!task.scheduledDate) return false
    return new Date(task.scheduledDate) < new Date()
  }, [task.scheduledDate])

  const handleClick = () => {
    setCurrentRow(task)
    setOpen('update')
  }

  return (
    <Draggable draggableId={String(task.id)} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={handleClick}
          className={`${styles.taskCard} bg-dark-bg border border-dark-border rounded-lg p-4 cursor-pointer transition-all ${
            snapshot.isDragging ? 'opacity-50' : 'hover:border-blue-500/50'
          }`}
          style={provided.draggableProps.style}
        >
          <div className="font-semibold text-sm truncate mb-2">{task.title}</div>

          <div className="flex items-center space-x-2 mb-3">
            {task.taskType && (
              <span className={`${typeColor} px-2 py-1 rounded text-xs`}>
                {task.taskType}
              </span>
            )}
            {priority && (
              <span
                className={`${priority.color} px-2 py-1 rounded text-xs flex items-center gap-1`}
              >
                {priority.icon}
                {task.priority}
              </span>
            )}
          </div>

          {task.assignedUsers && task.assignedUsers.length > 0 && (
            <div className="flex items-center mb-3">
              <div className="flex -space-x-2">
                {task.assignedUsers.slice(0, 3).map((user) => (
                  <div
                    key={user.id}
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-dark-border text-[10px] font-semibold text-white border border-dark-bg"
                    title={`${user.firstName} ${user.lastName ?? ''}`}
                  >
                    {user.firstName.slice(0, 1).toUpperCase()}
                    {(user.lastName ?? '').slice(0, 1).toUpperCase()}
                  </div>
                ))}
              </div>
              {task.assignedUsers.length > 3 && (
                <span className="text-xs text-dark-text-secondary ml-2">
                  +{task.assignedUsers.length - 3}
                </span>
              )}
            </div>
          )}

          {scheduledDateLabel && (
            <div
              className={`flex items-center border rounded p-2 text-xs ${
                isOverdue
                  ? 'bg-red-500/10 border-red-500/30 text-red-300'
                  : 'bg-orange-500/10 border-orange-500/30 text-orange-300'
              }`}
            >
              {isOverdue ? (
                <FaExclamationTriangle className="mr-1 inline" />
              ) : (
                <FaCalendarCheck className="mr-1 inline" />
              )}
              <span>{scheduledDateLabel}</span>
            </div>
          )}
        </div>
      )}
    </Draggable>
  )
}
