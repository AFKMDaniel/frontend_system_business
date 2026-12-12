import { useState } from 'react'
import { ArrowUpDown, Loader2, Plus, Search } from 'lucide-react'

import { useTranslation } from '@/shared/i18n'
import { useAppDispatch } from '@/shared/lib/hooks'
import { openDialog } from '@/shared/model'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/shared/ui/input-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'

import { useStageOrder } from '@/pages/team/processes/model/use-stage-order'
import { StageList } from '@/pages/team/processes/ui/stage-list'
import { ProcessEditorStatus } from '@/pages/team/processes/ui/process-editor-status'

type StagesEditorProps = { teamId: number }

export function StagesEditor({ teamId }: StagesEditorProps) {
  const { t } = useTranslation()

  const dispatch = useAppDispatch()

  const order = useStageOrder(teamId)

  const [search, setSearch] = useState('')

  const sortableCount = order.stages.filter(({ type }) => type === 'MIDDLE').length

  function startSorting() {
    if (!order.hasData || order.isSaving) return
    setSearch('')
    order.start()
  }

  function createStage() {
    if (!order.hasData || order.isSorting || order.isSaving) return
    dispatch(openDialog({ id: 'stage-form', props: { teamId } }))
  }

  if (!order.hasData) {
    return (
      <ProcessEditorStatus
        isLoading={order.isLoading}
        errorMessage={t('stageEditor.errors.load')}
        retry={() => {
          void order.refetch()
        }}
      />
    )
  }

  return (
    <section
      aria-labelledby="workflow-stages-heading"
      className="bg-muted/50 flex min-h-0 flex-col gap-3 overflow-hidden border p-3"
    >
      <header className="flex shrink-0 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <h2 id="workflow-stages-heading" className="text-sm font-semibold">
            {t('header.stages')}
          </h2>
          <Badge variant="secondary">{order.stages.length}</Badge>
        </div>
        {!order.isSorting && (
          <div className="flex shrink-0 gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label={t('stageEditor.changeOrder')}
                  disabled={order.isSaving || sortableCount < 2}
                  onClick={startSorting}
                >
                  <ArrowUpDown aria-hidden />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{t('stageEditor.changeOrder')}</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label={t('stageEditor.create')}
                  disabled={order.isSaving}
                  onClick={createStage}
                >
                  <Plus aria-hidden />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{t('stageEditor.create')}</TooltipContent>
            </Tooltip>
          </div>
        )}
      </header>
      <InputGroup className="shrink-0">
        <InputGroupInput
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('transitionEditor.searchStage')}
          aria-label={t('transitionEditor.searchStage')}
          disabled={order.isSorting}
        />
        <InputGroupAddon>
          <Search aria-hidden />
        </InputGroupAddon>
      </InputGroup>
      <StageList
        teamId={teamId}
        stages={order.stages}
        search={search}
        sorting={order.isSorting}
        saving={order.isSaving}
        onMove={order.move}
      />
      <div className="flex shrink-0 flex-col gap-2">
        <p className="text-muted-foreground text-xs">{t('stageEditor.fixedEnds')}</p>
        {order.hasConflict && (
          <p role="alert" className="text-destructive text-xs">
            {t('stageEditor.errors.orderConflict')}
          </p>
        )}
        {order.isSorting && (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={order.save} disabled={!order.canSave || order.isSaving}>
              {order.isSaving && (
                <Loader2 aria-hidden className="animate-spin" data-icon="inline-start" />
              )}
              {t('stageEditor.saveOrder')}
            </Button>
            <Button size="sm" variant="outline" onClick={order.cancel} disabled={order.isSaving}>
              {t('stageEditor.cancel')}
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}
