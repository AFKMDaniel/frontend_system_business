import { lazy } from 'react'

// Dialogs are split into separate chunks and fetched on first open.
export const dialogRegistry: DialogRegistry = {
  'join-team': lazy(() =>
    import('@/features/team/join-team').then((module) => ({ default: module.JoinTeamDialog })),
  ),
  'grade-task': lazy(() =>
    import('@/features/task/grade-task').then((module) => ({ default: module.GradeTaskDialog })),
  ),
  'rich-text-link': lazy(() =>
    import('@/shared/ui/rich-text-link-dialog').then((module) => ({
      default: module.RichTextLinkDialog,
    })),
  ),
  'stage-form': lazy(() =>
    import('@/pages/team/processes').then((module) => ({ default: module.StageFormDialog })),
  ),
  'delete-stage': lazy(() =>
    import('@/pages/team/processes').then((module) => ({ default: module.DeleteStageDialog })),
  ),
}
