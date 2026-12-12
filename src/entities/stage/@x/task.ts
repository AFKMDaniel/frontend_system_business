/**
 * The task entity renders task cards that carry a stage, so it needs the
 * stage DTO and stage type. This is an explicit entity cross-import surface
 * (`@x`) instead of reaching into the stage slice internals.
 */
export type { StageSchema, StageType } from '../model/stage'
export { STAGE_ACCENT } from '../ui/stage-accent'
