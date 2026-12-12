import type { EntityState } from '@reduxjs/toolkit'

import { rootApi } from '@/shared/api'
import { API_ENDPOINTS } from '@/shared/config'

import { stageAdapter } from '@/entities/stage/model/stage-adapter'

import type {
  StageCreateSchema,
  StageListSchema,
  StageOrderSchema,
  StageSchema,
  StageTransitionsSchema,
  TransitionReplaceRequest,
  UpdateStageRenameSchema,
} from '../model/stage'

export const stageApi = rootApi.injectEndpoints({
  endpoints: (builder) => ({
    getStages: builder.query<EntityState<StageSchema, number>, number>({
      query: (teamId) => API_ENDPOINTS.teams.stages(teamId),
      transformResponse: (response: StageListSchema) =>
        stageAdapter.setAll(stageAdapter.getInitialState(), response.stages),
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
      invalidatesTags: ['Stage', 'Task'],
    }),
    replaceStageOrder: builder.mutation<
      StageListSchema,
      { teamId: number; body: StageOrderSchema }
    >({
      query: ({ teamId, body }) => ({
        url: API_ENDPOINTS.teams.stageOrder(teamId),
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Stage', 'Task'],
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
