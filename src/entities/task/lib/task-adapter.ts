import { createEntityAdapter, createSelector } from '@reduxjs/toolkit'

import type { TaskSchema } from '../model/task'

export const taskAdapter = createEntityAdapter<TaskSchema>({
  sortComparer: (a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime(),
})

export const { selectAll: selectAllTasks, selectById: selectTaskById } = taskAdapter.getSelectors()

function getStageChangeTime(task: TaskSchema) {
  const timestamp = Date.parse(task.change_stage_at)
  return Number.isNaN(timestamp) ? -Infinity : timestamp
}

export const selectTasksByStage = createSelector(
  selectAllTasks,
  (tasks): Record<number, TaskSchema[]> => {
    const tasksByStage = tasks.reduce<Record<number, TaskSchema[]>>((map, task) => {
      const bucket = (map[task.stage.id] ??= [])
      bucket.push(task)
      return map
    }, {})

    for (const stageTasks of Object.values(tasksByStage)) {
      stageTasks.sort((a, b) => getStageChangeTime(a) - getStageChangeTime(b) || a.id - b.id)
    }

    return tasksByStage
  },
)
