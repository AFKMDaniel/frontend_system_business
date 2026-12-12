import { useState } from 'react'

import { stageApi } from '@/entities/stage'
import type { StageTransition } from '@/entities/stage'

import { sameTransitions } from '@/pages/team/processes/model/transition-draft'
import type { TransitionDraft } from '@/pages/team/processes/model/transition-draft'

const EMPTY_TRANSITIONS: StageTransition[] = []

export function useTransitionDraft(teamId: number) {
  const transitionsQuery = stageApi.useGetStageTransitionsQuery(teamId, {
    refetchOnMountOrArgChange: true,
    selectFromResult: ({ currentData, isFetching }) => ({
      transitions: currentData?.transitions,
      isLoading: !currentData && isFetching,
    }),
  })

  const [draft, setDraft] = useState<TransitionDraft | null>(null)
  const [saveConflict, setSaveConflict] = useState(false)

  const serverTransitions = transitionsQuery.transitions ?? EMPTY_TRANSITIONS
  const snapshot = draft?.snapshot ?? serverTransitions
  const transitions = draft?.transitions ?? serverTransitions
  const hasChanges = draft !== null && !sameTransitions(snapshot, transitions)
  const hasConflict = Boolean(
    draft && (saveConflict || !sameTransitions(snapshot, serverTransitions)),
  )

  function change(update: (transitions: StageTransition[]) => StageTransition[]) {
    if (!transitionsQuery.transitions || hasConflict) return

    setDraft((current) => {
      const snapshot = current?.snapshot ?? serverTransitions
      const transitions = update(current?.transitions ?? snapshot)
      return sameTransitions(snapshot, transitions) ? null : { snapshot, transitions }
    })
  }

  function upsert(transition: StageTransition) {
    const matches = (item: StageTransition) =>
      item.from_stage_id === transition.from_stage_id && item.to_stage_id === transition.to_stage_id
    change((transitions) =>
      transitions.some(matches)
        ? transitions.map((item) => (matches(item) ? transition : item))
        : [...transitions, transition],
    )
  }

  function remove(fromId: number, toId: number) {
    change((transitions) =>
      transitions.filter(
        (transition) => transition.from_stage_id !== fromId || transition.to_stage_id !== toId,
      ),
    )
  }

  function discard() {
    setDraft(null)
    setSaveConflict(false)
  }

  return {
    snapshot,
    transitions,
    hasData: Boolean(transitionsQuery.transitions),
    isLoading: transitionsQuery.isLoading,
    hasConflict,
    hasChanges,
    upsert,
    remove,
    discard,
    markConflict: () => setSaveConflict(true),
    refetch: transitionsQuery.refetch,
  }
}
