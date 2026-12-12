import type { StageType } from '@/entities/stage/model/stage'

export const STAGE_ACCENT: Record<StageType, string> = {
  OPEN: 'border-l-muted-foreground/40',
  MIDDLE: 'border-l-primary',
  END: 'border-l-emerald-500',
}
