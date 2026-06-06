import { TaskKanbanBoard } from './components/task-kanban-board'
import { TaskKanbanHeader } from './components/task-kanban-header'
import { TasksDialogs } from './components/tasks-dialogs'
import { TasksProvider } from './components/tasks-provider'
import './components/kanban.module.css'

export function Tasks() {
  return (
    <TasksProvider>
      <div className="flex h-full min-h-0 overflow-hidden">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex h-full flex-col">
            <TaskKanbanHeader />
            <TaskKanbanBoard />
          </div>
        </div>
      </div>
      <TasksDialogs />
    </TasksProvider>
  )
}
