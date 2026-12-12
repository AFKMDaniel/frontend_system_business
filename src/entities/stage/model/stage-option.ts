import type { StageSchema } from '@/entities/stage/model/stage'

export type StageOption<
  TStage extends Pick<StageSchema, 'id' | 'name' | 'type'> = Pick<
    StageSchema,
    'id' | 'name' | 'type'
  >,
> = {
  value: string
  label: string
  stage: TStage
}

export function toStageOption<TStage extends Pick<StageSchema, 'id' | 'name' | 'type'>>(
  stage: TStage,
): StageOption<TStage> {
  return { value: String(stage.id), label: stage.name, stage }
}
