import type { ReactNode } from 'react'
import { DragDropProvider, DragOverlay } from '@dnd-kit/react'

import type { TaskDragData } from '@/pages/team/tasks/model/task-drag'
import { TaskCard } from '@/entities/task'
import { ExecutorInfo } from '@/entities/team'

import { useTaskStageDrop } from '../model/use-task-stage-drop'

type TaskStageDndProviderProps = {
  children: ReactNode
}

export function TaskStageDndProvider({ children }: TaskStageDndProviderProps) {
  const { handleDragEnd } = useTaskStageDrop()

  return (
    <DragDropProvider onDragEnd={handleDragEnd}>
      {children}
      <DragOverlay>
        {({ data }) => {
          const { task } = data as TaskDragData
          return (
            <TaskCard
              task={task}
              executor={<ExecutorInfo email={task.executor?.email ?? null} />}
            />
          )
        }}
      </DragOverlay>
    </DragDropProvider>
  )
}
