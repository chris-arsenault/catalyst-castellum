import type { CombatDefinition, EncounterState, EncounterTower } from "../encounter/types";
import { CALIBRATION_PERCENT, hasGraftService } from "../world/graftServices";
import { towerDefinition } from "../encounter/catalogs";
import {
  environmentalTowerCadenceMultiplier,
  environmentalTowerRangeMultiplier,
} from "./environmentalFields";

export interface EffectiveTowerStats {
  damageMultiplier: number;
  cadence: number;
  range: number;
  minimumRange: number;
  targetCap: number;
  firingArc: number;
}

export const effectiveTowerStats = (
  tower: EncounterTower,
  definition: Pick<CombatDefinition, "towers">,
  state?: Pick<EncounterState, "map" | "environmentalFields">
): EffectiveTowerStats => {
  const chassis = towerDefinition(definition, tower.chassisId);
  const upgrades = tower.upgrades.flatMap((upgradeId) => {
    const upgrade = chassis.upgrades.find((candidate) => candidate.id === upgradeId);
    return upgrade ? [upgrade] : [];
  });
  const ceilingBurner =
    tower.chassisId === "carbon_burner" && tower.placement.mountFace === "ceiling";
  const calibrated =
    state &&
    tower.provenance === "hull" &&
    upgrades.length > 0 &&
    hasGraftService(state.map, "calibration");
  return {
    damageMultiplier: upgrades.reduce(
      (value, upgrade) => value * upgrade.damageMultiplier,
      calibrated ? 1 + CALIBRATION_PERCENT / 100 : 1
    ),
    cadence:
      chassis.cadence *
      upgrades.reduce((value, upgrade) => value * upgrade.cadenceMultiplier, 1) *
      (state ? environmentalTowerCadenceMultiplier(state, tower) : 1),
    range:
      (chassis.range + upgrades.reduce((value, upgrade) => value + upgrade.rangeDelta, 0)) *
      (ceilingBurner ? 0.72 : 1) *
      (state ? environmentalTowerRangeMultiplier(state, tower) : 1),
    minimumRange: chassis.minimumRange,
    targetCap:
      chassis.targetCap + upgrades.reduce((value, upgrade) => value + upgrade.targetCapDelta, 0),
    firingArc:
      chassis.firingArc +
      upgrades.reduce((value, upgrade) => value + upgrade.arcDelta, 0) +
      (ceilingBurner ? 42 : 0),
  };
};
