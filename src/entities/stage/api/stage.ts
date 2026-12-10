import { rootApi } from '@/shared/api'
import { API_ENDPOINTS } from '@/shared/config'

import type {
  StageCreateSchema,
  StageListSchema,
  StageSchema,
  StageTransitionsSchema,
  TransitionReplaceRequest,
  UpdateStageRenameSchema,
} from '../model/stage'

// TODO: normalize stages with createEntityAdapter (keyed by stage.id), like
// teamMemberAdapter/taskAdapter:
// - add entities/stage/lib/stage-adapter.ts (stageAdapter, selectAllStages, selectStageById)
// - getStages transformResponse -> stageAdapter.setAll(...)
// - useStageData/getStages consumers read from the normalized state instead of
//   sorting and searching the raw StageListSchema array on every render
// - task.stage can then reference the normalized stage instead of an embedded copy

export const stageApi = rootApi.injectEndpoints({
  endpoints: (builder) => ({
    getStages: builder.query<StageListSchema, number>({
      query: (teamId) => API_ENDPOINTS.teams.stages(teamId),
      transformResponse: (response: StageListSchema): StageListSchema => ({
        ...response,
        stages: [...response.stages].sort((a, b) => a.position - b.position),
      }),
      providesTags: ['Stage'],
    }),
    getStageTransitions: builder.query<StageTransitionsSchema, number>({
      query: (teamId) => API_ENDPOINTS.teams.stageTransitions(teamId),
      providesTags: ['Stage'],
    }),
    createStage: builder.mutation<StageSchema, { teamId: number; body: StageCreateSchema }>({
      query: ({ teamId, body }) => ({
        url: API_ENDPOINTS.teams.stageCreate(teamId),
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Stage'],
    }),
    updateStage: builder.mutation<
      StageSchema,
      { teamId: number; stageId: number; body: UpdateStageRenameSchema }
    >({
      query: ({ teamId, stageId, body }) => ({
        url: API_ENDPOINTS.teams.stageUpdate(teamId, stageId),
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Stage'],
    }),
    deleteStage: builder.mutation<void, { teamId: number; stageId: number }>({
      query: ({ teamId, stageId }) => ({
        url: API_ENDPOINTS.teams.stageDelete(teamId, stageId),
        method: 'DELETE',
      }),
      invalidatesTags: ['Stage'],
    }),
    replaceStageTransitions: builder.mutation<
      StageTransitionsSchema,
      { teamId: number; body: TransitionReplaceRequest }
    >({
      query: ({ teamId, body }) => ({
        url: API_ENDPOINTS.teams.stageTransitions(teamId),
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Stage'],
    }),
  }),
})
