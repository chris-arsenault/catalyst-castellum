import { enemyDefinition } from "../encounter/catalogs";
import type { EncounterContext } from "../encounter/types";
import { enemyStatsAtLevel } from "../engine/enemyLevel";

/** The crew pays for holding the wave. Breaches cost Core integrity only. */
export const waveReward = ({ combat, definition }: EncounterContext): number =>
  definition.wave.reduce(
    (sum, spawn) =>
      sum + enemyStatsAtLevel(enemyDefinition(combat, spawn.type), spawn.level).matterYield,
    0
  );
