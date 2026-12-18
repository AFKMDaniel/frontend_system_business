import { useMemo, useRef, useState } from 'react'
import { Loader2, Plus } from 'lucide-react'

import type { StageTransition } from '@/entities/stage'
import { useTranslation } from '@/shared/i18n'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { ScrollArea } from '@/shared/ui/scroll-area'

import { makeSelectTransitionsByDestination } from '@/pages/team/processes/model/transition-draft'
import {
  makeSelectConfiguredTransitions,
  makeSelectTransitionDestinations,
  requiresFinalStagePrivilege,
} from '@/pages/team/processes/model/transition-editor'
import type {
  TransitionEditorControls,
  TransitionStage,
  TransitionStageOption,
} from '@/pages/team/processes/model/transition-editor'
import { AddTransitionForm } from '@/pages/team/processes/ui/add-transition-form'
import { TransitionRow } from '@/pages/team/processes/ui/transition-row'

type TransitionsEditorProps = {
  source: TransitionStage
  stageOptions: TransitionStageOption[]
  outgoingTransitions: StageTransition[]
  controls: TransitionEditorControls
}

export function TransitionsEditor({
  source,
  stageOptions,
  outgoingTransitions,
  controls,
}: TransitionsEditorProps) {
  const { t } = useTranslation()

  const addButton = useRef<HTMLButtonElement>(null)

  const [adding, setAdding] = useState(false)

  const selectByDestination = useMemo(makeSelectTransitionsByDestination, [])
  const selectConfigured = useMemo(makeSelectConfiguredTransitions, [])
  const selectDestinations = useMemo(makeSelectTransitionDestinations, [])

  const outgoing = selectByDestination(outgoingTransitions)
  const configured = selectConfigured(stageOptions, source.type, outgoing)
  const destinations = selectDestinations(stageOptions, source.id, outgoing)
  const { disabled } = controls

  function setAccess(destination: TransitionStage, requiresPrivilege: boolean) {
    controls.onUpsert({
      from_stage_id: source.id,
      to_stage_id: destination.id,
      requires_privilege:
        requiresPrivilege || requiresFinalStagePrivilege(source.type, destination.type),
    })
  }

  function closeForm() {
    setAdding(false)
    addButton.current?.focus()
  }

  return (
    <section
      aria-labelledby="workflow-transitions-heading"
      className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 overflow-hidden"
    >
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <h2
            id="workflow-transitions-heading"
            className="min-w-0 text-sm font-semibold wrap-break-word"
          >
            {t('transitionEditor.outgoing', { name: source.name })}
          </h2>
          <Badge variant="outline" className="min-w-6 px-1.5 tabular-nums">
            {configured.length}
          </Badge>
        </div>
        <Button
          ref={addButton}
          size="sm"
          variant="outline"
          onClick={() => setAdding(true)}
          disabled={disabled || adding || destinations.length === 0}
          aria-expanded={adding}
        >
          <Plus aria-hidden data-icon="inline-start" />
          {t('transitionEditor.addTransition')}
        </Button>
      </header>
      <ScrollArea
        type="auto"
        className="min-h-0 flex-1 [&:has(>[data-slot=scroll-area-scrollbar][data-orientation=vertical])_[data-slot=workflow-transition-list]]:pr-4"
      >
        <div data-slot="workflow-transition-list" className="flex flex-col gap-2.5 p-px">
          {configured.length > 0 ? (
            <ul aria-label={t('transitionEditor.configured')} className="flex flex-col gap-2">
              {configured.map(({ stage, requiresPrivilege, locked }) => (
                <TransitionRow
                  key={stage.id}
                  stage={stage}
                  requiresPrivilege={requiresPrivilege}
                  locked={locked}
                  disabled={disabled}
                  onChangeAccess={(value) => setAccess(stage, value)}
                  onRemove={() => controls.onRemove(source.id, stage.id)}
                />
              ))}
            </ul>
          ) : !adding ? (
            <p className="text-muted-foreground border border-dashed px-3 py-5 text-center text-xs">
              {t('transitionEditor.empty')}
            </p>
          ) : null}
          {adding && destinations.length > 0 && (
            <Card size="sm" className="gap-3">
              <CardHeader>
                <CardTitle>{t('transitionEditor.addTransition')}</CardTitle>
              </CardHeader>
              <CardContent>
                <AddTransitionForm
                  sourceType={source.type}
                  destinations={destinations}
                  disabled={disabled}
                  onAdd={(destination, value) => {
                    setAccess(destination, value)
                    closeForm()
                  }}
                  onCancel={closeForm}
                />
              </CardContent>
            </Card>
          )}
        </div>
      </ScrollArea>
      {controls.hasConflict && (
        <p role="alert" className="text-destructive shrink-0 text-xs">
          {t('transitionEditor.conflict')}
        </p>
      )}
      <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2">
        {controls.hasChanges && (
          <span role="status" className="text-muted-foreground mr-auto text-xs">
            {t('workflowEditor.unsavedTransitions')}
          </span>
        )}
        {controls.hasChanges && (
          <Button
            size="sm"
            variant="outline"
            disabled={controls.isSaving}
            onClick={() => {
              setAdding(false)
              controls.onDiscard()
            }}
          >
            {t('transitionEditor.discard')}
          </Button>
        )}
        <Button size="sm" onClick={controls.onSave} disabled={disabled || !controls.hasChanges}>
          {controls.isSaving && (
            <Loader2 className="animate-spin" aria-hidden data-icon="inline-start" />
          )}
          {t('transitionEditor.save')}
        </Button>
      </footer>
    </section>
  )
}
