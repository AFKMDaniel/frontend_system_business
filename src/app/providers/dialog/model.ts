import { createElement, lazy } from 'react'
import type { ReactNode } from 'react'

import type {
  AskDialogControls,
  AskDialogId,
  OpenDialogControls,
  OpenDialogId,
} from '@/shared/lib/dialog'

type OpenDialogRegistry = {
  [K in OpenDialogId]: (props: DialogPropsMap[K], controls: OpenDialogControls) => ReactNode
}

type AskDialogRegistry = {
  [K in AskDialogId]: (
    props: DialogPropsMap[K],
    controls: AskDialogControls<DialogResultMap[K]>,
  ) => ReactNode
}

// Dialogs are split into separate chunks and fetched on first open.
const JoinTeamDialog = lazy(() =>
  import('@/features/team/join-team').then((module) => ({ default: module.JoinTeamDialog })),
)
const StageFormDialog = lazy(() =>
  import('@/pages/team/processes').then((module) => ({ default: module.StageFormDialog })),
)
const DeleteStageDialog = lazy(() =>
  import('@/pages/team/processes').then((module) => ({ default: module.DeleteStageDialog })),
)
const GradeTaskDialog = lazy(() =>
  import('@/features/task/grade-task').then((module) => ({ default: module.GradeTaskDialog })),
)
const RichTextLinkDialog = lazy(() =>
  import('@/shared/ui/rich-text-link-dialog').then((module) => ({
    default: module.RichTextLinkDialog,
  })),
)

export const openDialogRegistry: OpenDialogRegistry = {
  'join-team': (_, controls) => createElement(JoinTeamDialog, controls),
  'stage-form': (props, controls) => createElement(StageFormDialog, { ...props, ...controls }),
  'delete-stage': (props, controls) => createElement(DeleteStageDialog, { ...props, ...controls }),
}

export const askDialogRegistry: AskDialogRegistry = {
  'grade-task': (_, controls) => createElement(GradeTaskDialog, controls),
  'rich-text-link': (props, controls) =>
    createElement(RichTextLinkDialog, { ...props, ...controls }),
}
