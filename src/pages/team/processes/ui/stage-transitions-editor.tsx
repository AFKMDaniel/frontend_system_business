import { useId, useMemo, useState } from 'react'

import {
  EMPTY_STAGE_STATE,
  selectStageById,
  selectStageIds,
  stageApi,
  StageCombobox,
  toStageOption,
} from '@/entities/stage'
import type { StageTransition } from '@/entities/stage'
import { useTranslation } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { Field, FieldLabel } from '@/shared/ui/field'

import { makeSelectEditorOutgoingTransitions } from '@/pages/team/processes/model/transition-draft'
import { selectTransitionStageOptions } from '@/pages/team/processes/model/transition-editor'
import type {
  TransitionEditorControls,
  TransitionStageOption,
} from '@/pages/team/processes/model/transition-editor'
import { useSaveProcessTransitions } from '@/pages/team/processes/model/use-save-process-transitions'
import { useTransitionDraft } from '@/pages/team/processes/model/use-transition-draft'
import { ProcessEditorStatus } from '@/pages/team/processes/ui/process-editor-status'
import { TransitionsEditor } from '@/pages/team/processes/ui/transitions-editor'

type StageTransitionsEditorProps = { teamId: number }

export function StageTransitionsEditor({ teamId }: StageTransitionsEditorProps) {
  const { t } = useTranslation()

  const sourceId = useId()

  const draft = useTransitionDraft(teamId)

  const saving = useSaveProcessTransitions(teamId)

  const [selectedId, setSelectedId] = useState<number>()

  const selectOutgoing = useMemo(makeSelectEditorOutgoingTransitions, [])

  const { source, sourceOptions, hasData, isLoading, refetch } = stageApi.useGetStagesQuery(
    teamId,
    {
      refetchOnMountOrArgChange: true,
      selectFromResult: ({ currentData, isFetching }) => {
        const stages = currentData ?? EMPTY_STAGE_STATE
        const selected = selectedId !== undefined ? selectStageById(stages, selectedId) : undefined
        const firstId = selectStageIds(stages)[0]

        return {
          source:
            selected ?? (firstId !== undefined ? selectStageById(stages, firstId) : undefined),
          sourceOptions: selectTransitionStageOptions(stages),
          hasData: Boolean(currentData),
          isLoading: !currentData && isFetching,
        }
      },
    },
  )

  const outgoing = selectOutgoing(draft.transitions, source?.id)
  const editingDisabled = saving.isSaving || draft.hasConflict || !draft.hasData || !hasData

  async function saveTransitions() {
    if (!draft.hasChanges || editingDisabled) return
    const result = await saving.save({ snapshot: draft.snapshot, transitions: draft.transitions })
    if (result === 'saved') draft.discard()
    if (result === 'conflict') draft.markConflict()
  }

  function upsertTransition(transition: StageTransition) {
    if (!editingDisabled) draft.upsert(transition)
  }

  function removeTransition(fromId: number, toId: number) {
    if (!editingDisabled) draft.remove(fromId, toId)
  }

  function discardTransitions() {
    if (!saving.isSaving) draft.discard()
  }

  if (!draft.hasData || !hasData) {
    return (
      <ProcessEditorStatus
        isLoading={draft.isLoading || isLoading}
        errorMessage={t('transitionEditor.loadError')}
        retry={() => {
          void draft.refetch()
          void refetch()
        }}
      />
    )
  }

  const controls: TransitionEditorControls = {
    disabled: editingDisabled,
    isSaving: saving.isSaving,
    hasChanges: draft.hasChanges,
    hasConflict: draft.hasConflict,
    onUpsert: upsertTransition,
    onRemove: removeTransition,
    onSave: saveTransitions,
    onDiscard: discardTransitions,
  }
  const sourceOption: TransitionStageOption | null = source ? toStageOption(source) : null

  return (
    <section
      aria-label={t('transitionEditor.title')}
      className="bg-muted/50 flex min-h-0 min-w-0 flex-col gap-3 overflow-hidden border p-3"
    >
      {source ? (
        <>
          <Field className="shrink-0">
            <FieldLabel htmlFor={sourceId}>{t('transitionEditor.source')}</FieldLabel>
            <StageCombobox
              id={sourceId}
              items={sourceOptions}
              value={sourceOption}
              disabled={saving.isSaving}
              onValueChange={(option) => {
                if (option && !saving.isSaving) setSelectedId(option.stage.id)
              }}
            />
          </Field>
          <TransitionsEditor
            key={source.id}
            source={source}
            stageOptions={sourceOptions}
            outgoingTransitions={outgoing}
            controls={controls}
          />
        </>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col items-start justify-center gap-3">
          <p className="text-muted-foreground text-sm">{t('transitionEditor.noStages')}</p>
          {draft.hasChanges && (
            <Button variant="outline" disabled={saving.isSaving} onClick={discardTransitions}>
              {t('transitionEditor.discard')}
            </Button>
          )}
        </div>
      )}
    </section>
  )
}
