import type { GradeTask } from '@/entities/task'
import type { DeleteStageDialogProps, StageFormDialogProps } from '@/pages/team/processes'
import type { LinkDialogResult, RichTextLinkDialogProps } from '@/shared/ui/rich-text-link-dialog'

declare global {
  type DialogPropsMap = {
    'join-team': undefined
    'grade-task': undefined
    'rich-text-link': RichTextLinkDialogProps
    'stage-form': StageFormDialogProps
    'delete-stage': DeleteStageDialogProps
  }

  type DialogResultMap = {
    'grade-task': { grade: GradeTask }
    'rich-text-link': LinkDialogResult
  }
}

export {}
