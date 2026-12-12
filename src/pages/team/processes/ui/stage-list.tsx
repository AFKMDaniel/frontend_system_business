import { DragDropProvider } from '@dnd-kit/react'
import type { DragEndEvent } from '@dnd-kit/react'
import { isSortable } from '@dnd-kit/react/sortable'

import type { StageSchema } from '@/entities/stage'
import { useTranslation } from '@/shared/i18n'
import { useAppDispatch } from '@/shared/lib/hooks'
import { openDialog } from '@/shared/model'
import { ScrollArea } from '@/shared/ui/scroll-area'

import { StageRow } from '@/pages/team/processes/ui/stage-row'

type StageListProps = {
  teamId: number
  stages: StageSchema[]
  search: string
  sorting: boolean
  saving: boolean
  onMove: (stageId: number, position: number) => void
}

export function StageList({ teamId, stages, search, sorting, saving, onMove }: StageListProps) {
  const { t } = useTranslation()

  const dispatch = useAppDispatch()

  const query = search.trim().toLocaleLowerCase()
  const visibleStages = stages.filter(({ name }) => name.toLocaleLowerCase().includes(query))

  function editStage(stage: StageSchema) {
    if (sorting || saving) return
    dispatch(openDialog({ id: 'stage-form', props: { teamId, stage } }))
  }

  function deleteStage(stage: StageSchema) {
    if (sorting || saving) return

    dispatch(openDialog({ id: 'delete-stage', props: { teamId, stage } }))
  }

  function handleDragEnd(event: DragEndEvent) {
    const { source } = event.operation
    if (
      sorting &&
      !saving &&
      !event.canceled &&
      isSortable(source) &&
      typeof source.id === 'number' &&
      source.initialIndex !== source.index
    ) {
      onMove(source.id, source.index)
    }
  }

  return (
    <ScrollArea
      type="auto"
      className="min-h-0 flex-1 [&:has(>[data-slot=scroll-area-scrollbar][data-orientation=vertical])_[data-slot=workflow-stage-list]]:pr-4"
    >
      <div data-slot="workflow-stage-list" className="p-px">
        <DragDropProvider key={sorting ? 'reorder' : 'view'} onDragEnd={handleDragEnd}>
          <ol aria-label={t('stageEditor.boardOrder')} className="flex flex-col gap-2.5">
            {visibleStages.map((stage, index) => (
              <StageRow
                key={stage.id}
                teamId={teamId}
                stage={stage}
                index={index}
                sorting={sorting}
                saving={saving}
                onEdit={editStage}
                onDelete={deleteStage}
              />
            ))}
          </ol>
        </DragDropProvider>
        {visibleStages.length === 0 && (
          <p
            role="status"
            className="text-muted-foreground border border-dashed px-3 py-5 text-center text-xs"
          >
            {t(query ? 'transitionEditor.noMatches' : 'transitionEditor.noStages')}
          </p>
        )}
      </div>
    </ScrollArea>
  )
}
