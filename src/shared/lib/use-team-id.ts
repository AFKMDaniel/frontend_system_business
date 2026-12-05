import { useParams } from 'react-router-dom'

export function useTeamId(): number | null {
  const { teamId } = useParams<'teamId'>()

  return teamId ? Number(teamId) : null
}
