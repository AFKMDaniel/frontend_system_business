export type StageType = 'OPEN' | 'MIDDLE' | 'END'

export interface StageSchema {
  id: number
  type: StageType
  name: string
  position: number
}

export interface StageListSchema {
  team_id: number
  stages: StageSchema[]
}

export interface StageTransition {
  from_stage_id: number
  to_stage_id: number
  requires_privilege: boolean
}

export interface StageTransitionsSchema {
  team_id: number
  transitions: StageTransition[]
}

export interface StageCreateSchema {
  name: string
  position?: number | null
}

export interface UpdateStageRenameSchema {
  name: string
}

export interface StageOrderSchema {
  expected_stage_ids: number[]
  stage_ids: number[]
}

export interface TransitionReplaceRequest {
  transitions: StageTransition[]
}
