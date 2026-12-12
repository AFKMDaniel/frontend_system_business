import type { EntityState } from '@reduxjs/toolkit'

import { selectStageById, selectStageIds } from '@/entities/stage'
import type { StageSchema } from '@/entities/stage'

export function sameStageOrder(left: readonly number[], right: readonly number[]): boolean {
  return left.length === right.length && left.every((id, index) => id === right[index])
}

export function moveStage(
  stages: EntityState<StageSchema, number>,
  stageId: number,
  position: number,
): number[] {
  const stageIds = selectStageIds(stages)
  const currentIndex = stageIds.indexOf(stageId)
  if (
    currentIndex < 0 ||
    currentIndex === position ||
    selectStageById(stages, stageId)?.type !== 'MIDDLE' ||
    selectStageById(stages, stageIds[position])?.type !== 'MIDDLE'
  ) {
    return stageIds
  }

  const next = [...stageIds]
  next.splice(currentIndex, 1)
  next.splice(position, 0, stageId)
  return next
}

export type StageOrderDraft = EntityState<StageSchema, number>
