import type { EncounterTower } from "../encounter/types";
import type { TowerRoundReport } from "../towerTypes";
import type { GameDefinition } from "../definitionTypes";
import type { GameState } from "../types";
import {
  DOCK_REPAIR,
  hasGraftService,
  SALVAGE_POINTS,
  type GraftService,
} from "../world/graftServices";
import { nextLevelIdFor } from "./campaign";

/** The wave report keeps the investment record while only hull geometry is editable. */
export const detachSiteTowers = (state: GameState): void => {
  for (const [towerId, tower] of Object.entries(state.encounter.towers)) {
    if (tower.provenance !== "site") continue;
    delete state.encounter.towers[towerId];
    delete state.encounter.process.towerSupply[towerId];
    delete state.encounter.process.towerResources[towerId];
    state.encounter.towerAttacks = state.encounter.towerAttacks.filter(
      (attack) => attack.towerId !== towerId
    );
  }
};

const siteRecovery = (state: GameState, definition: GameDefinition, bonus: number): number => {
  const { towers, result } = state.encounter;
  // Tower construction and sale are locked throughout intermission. The only
  // towers absent from the final roster after a hull edit are site mounts.
  const roster: Record<string, EncounterTower | TowerRoundReport> = result?.report.towers ?? towers;
  let recovered = 0;
  for (const [id, tower] of Object.entries(roster)) {
    if (towers[id]?.provenance === "hull") continue;
    const cost = "matterInvested" in tower ? tower.matterInvested : tower.totalMatterSpent;
    const ratio = definition.towers[tower.chassisId].recoveryRatio;
    recovered += Math.floor(cost * Math.min(1, (ratio * 100 + bonus) / 100));
  }
  return recovered;
};

/** Preview and settlement use the same per-tower rounding. Carried defenses count
 * toward the next site's emergency reserve at their dismantling value. */
export const departure = (
  state: GameState,
  definition: GameDefinition,
  proposal?: { service: GraftService; cost: number }
) => {
  const next = nextLevelIdFor(state.campaign.levelId, definition);
  if (!next) throw new Error("Campaign complete.");
  const { map, towers, matter, coreIntegrity } = state.encounter;
  const active = (service: GraftService) =>
    proposal?.service === service || hasGraftService(map, service);
  const bonus = active("salvage") ? SALVAGE_POINTS : 0;
  const recovered = siteRecovery(state, definition, bonus);
  let carried = 0;
  for (const tower of Object.values(towers)) {
    if (tower.provenance !== "hull") continue;
    carried += Math.floor(
      tower.totalMatterSpent * definition.towers[tower.chassisId].recoveryRatio
    );
  }
  const budget = matter + recovered - (proposal?.cost ?? 0);
  const level = definition.levels[next];
  const reserve = Math.max(0, Math.floor(level.startingMatter * 0.7) - carried - budget);
  const repair = active("repair")
    ? Math.min(DOCK_REPAIR, Math.max(0, level.startingCoreIntegrity - coreIntegrity))
    : 0;
  return {
    recovered,
    reserve,
    repair,
    matter: budget + reserve,
    coreIntegrity: coreIntegrity + repair,
  };
};
