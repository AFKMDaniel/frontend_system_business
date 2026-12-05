import type { ReactNode } from 'react'
import { DragDropProvider } from '@dnd-kit/react'
import { Feedback } from '@dnd-kit/dom'

import { useTaskStageDrop } from '../model/use-task-stage-drop'

type TaskStageDndProviderProps = {
  children: ReactNode
}

export function TaskStageDndProvider({ children }: TaskStageDndProviderProps) {
  const { handleDragEnd } = useTaskStageDrop()

  return (
    <DragDropProvider
      plugins={(defaults) => [...defaults, Feedback.configure({ dropAnimation: null })]}
      onDragEnd={handleDragEnd}
    >
      {children}
    </DragDropProvider>
  )
}
