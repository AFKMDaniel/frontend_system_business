import { useTranslation } from '@/shared/i18n'
import { useTeamId } from '@/shared/lib/use-team-id'
import { TooltipProvider } from '@/shared/ui/tooltip'

import { StagesEditor } from '@/pages/team/processes/ui/stages-editor'
import { StageTransitionsEditor } from '@/pages/team/processes/ui/stage-transitions-editor'

export function TeamProcessesPage() {
  const { t } = useTranslation()

  const teamId = useTeamId()

  if (teamId == null) return null

  return (
    <TooltipProvider key={teamId}>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto md:overflow-visible">
        <h1 className="page-title shrink-0">{t('workflowEditor.title')}</h1>
        <div className="grid min-h-136 flex-1 grid-rows-[minmax(16rem,1fr)_minmax(18rem,1.5fr)] gap-3 md:min-h-0 md:grid-cols-[minmax(18rem,1fr)_minmax(0,2fr)] md:grid-rows-1">
          <StagesEditor teamId={teamId} />
          <StageTransitionsEditor teamId={teamId} />
        </div>
      </div>
    </TooltipProvider>
  )
}
