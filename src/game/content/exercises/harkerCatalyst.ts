import { ENEMY_DEFINITIONS } from "../enemies";
import { TOWER_DEFINITIONS, upgrade } from "../towers";
import type { CombatDefinition, EncounterDefinition, EncounterSpawn } from "../../encounter/types";
import type { EnemyType, TowerChassisId, TowerDefinition } from "../../types";
import { facilityModelForMap } from "../../world/derivedModel";
import { createHarkerExerciseMap } from "./harkerMap";

const harkerExerciseMap = createHarkerExerciseMap();

const specializations = (id: TowerChassisId) => {
  const weapon = {
    flash_chamber: "precision",
    carbon_burner: "cone",
    caustic_jet: "induction",
  } as const;
  if (id !== "flash_chamber" && id !== "carbon_burner" && id !== "caustic_jet") return [];
  return [
    upgrade(`${weapon[id]}_long`, 15, {
      rangeDelta: 5,
      cadenceMultiplier: 0.9,
      damageMultiplier: 1.45,
    }),
    upgrade(`${weapon[id]}_rapid`, 15, { rangeDelta: -2, cadenceMultiplier: 1.9 }),
  ];
};

const deviceTower = (id: TowerChassisId, values: Partial<TowerDefinition>): TowerDefinition => {
  const upgrades = specializations(id);
  return {
    ...structuredClone(TOWER_DEFINITIONS[id]),
    supply: null,
    buildRecoveryRatio: 1,
    upgradeLimit: Math.min(1, upgrades.length),
    upgrades,
    ...values,
  };
};
const pressurePacket = (sourceId: "tower_flash" | "tower_caustic", pressure: number) => ({
  sourceId,
  channels: { atmosphere: 0, corrosion: 0, heat: 0, pressure, radiation: 0 },
});

/** Harker prices let players exchange a gun for a catalyst or a pair of fields. */
export const harkerCatalystCombat: CombatDefinition = {
  id: "harker-catalyst-combat",
  contentVersion: 2,
  tickSeconds: 0.1,
  towers: {
    flash_chamber: deviceTower("flash_chamber", {
      buildCost: 20,
      cadence: 0.8,
      attack: {
        strategy: "hitscan",
        projectileSpeed: 0,
        radius: 0,
        packets: [pressurePacket("tower_flash", 24)],
        controlEffects: [],
      },
    }),
    caustic_jet: deviceTower("caustic_jet", {
      buildCost: 20,
      cadence: 2,
      attack: {
        strategy: "projectile",
        projectileSpeed: 18,
        radius: 0,
        packets: [pressurePacket("tower_caustic", 8)],
        controlEffects: [],
      },
    }),
    carbon_burner: deviceTower("carbon_burner", { buildCost: 20, firingArc: 90 }),
    quench_coil: deviceTower("quench_coil", {
      buildCost: 10,
      range: 6,
      targetCap: 6,
      firingArc: 360,
      eligibleLayers: ["ground", "flying"],
      attack: { strategy: "area", projectileSpeed: 0, radius: 6, packets: [], controlEffects: [] },
    }),
    carbonyl_marker: deviceTower("carbonyl_marker", {
      buildCost: 20,
      range: 6,
      targetCap: 4,
      cadence: 1,
      targetPolicies: ["first", "strongest"],
      attack: {
        strategy: "hitscan",
        projectileSpeed: 0,
        radius: 0,
        packets: [],
        controlEffects: [],
      },
    }),
  },
  enemies: Object.fromEntries(
    (["deckmouth", "flintjack", "clatter", "splitback", "shear_jelly"] as const).map((id) => [
      id,
      { ...structuredClone(ENEMY_DEFINITIONS[id]), needsOxygen: false },
    ])
  ),
  mechanics: {
    kind: "catalyst",
    rules: {
      chargeCapacity: 100,
      chargeDecayPerSecond: 5,
      chargeDecayDelaySeconds: 1,
      movementFloor: 0.35,
      movementCeiling: 1.5,
    },
    susceptibility: { deckmouth: 1, flintjack: 1, clatter: 1, splitback: 1, shear_jelly: 0.5 },
    devices: {
      flash_chamber: { kind: "weapon", chargePerHit: 0 },
      caustic_jet: { kind: "weapon", chargePerHit: 25, projectileRadius: 0.4 },
      carbon_burner: { kind: "weapon", chargePerHit: 0 },
      quench_coil: {
        kind: "field",
        radius: 6,
        targetCap: 6,
        strength: 3.5,
        eligibleLayers: ["ground", "flying"],
        activationSeconds: 1,
        defaultMode: "attract",
      },
      carbonyl_marker: {
        kind: "discharge",
        radius: 6,
        seedThreshold: 40,
        secondaryThreshold: 15,
        linkDistance: 3.5,
        targetCap: 4,
        consumeCap: 75,
        damagePerCharge: 1,
        cooldownSeconds: 1,
        channel: "pressure",
        sourceId: "tower_discharge",
        eligibleLayers: ["ground", "flying"],
      },
    },
  },
};

const group = (
  type: EnemyType,
  count: number,
  interval: number,
  start = 5,
  routeId = "lower"
): EncounterSpawn[] =>
  Array.from({ length: count }, (_, index) => ({
    type,
    tick: start + index * interval,
    level: 20,
    routeId,
  }));

const waves: EncounterSpawn[][] = [
  // A quiet interval lets even slow weapons reset before the second pair.
  [...group("deckmouth", 2, 14), ...group("deckmouth", 2, 14, 69)],
  // Dense packs reward a cone or chain. The fast tail tests coverage near the Core.
  [...group("deckmouth", 3, 5), ...group("deckmouth", 3, 5, 65), ...group("flintjack", 2, 19, 162)],
  // Both columns reach the top of the first ladder about ten seconds in.
  [
    ...group("clatter", 6, 7),
    ...group("splitback", 1, 0, 58),
    ...group("deckmouth", 3, 12, 90, "upper"),
  ],
  // The upper rush catches the armored lead as it descends into the gallery.
  [
    ...group("splitback", 2, 30),
    ...group("deckmouth", 2, 13, 41),
    ...group("splitback", 1, 0, 76, "upper"),
    ...group("shear_jelly", 3, 8, 114, "upper"),
    ...group("flintjack", 5, 6, 135, "upper"),
  ],
  // Two convergences at the drop. The armored column changes sides between them.
  [
    ...group("deckmouth", 7, 5),
    ...group("splitback", 2, 15, 66, "upper"),
    ...group("shear_jelly", 5, 7, 102, "upper"),
    ...group("splitback", 2, 18, 76),
    ...group("clatter", 7, 5, 112),
    ...group("deckmouth", 4, 6, 194, "upper"),
    ...group("flintjack", 6, 5, 217, "upper"),
  ],
];
const unlocked: TowerChassisId[][] = [
  ["flash_chamber", "carbon_burner"],
  ["flash_chamber", "carbon_burner", "caustic_jet", "carbonyl_marker"],
  ["flash_chamber", "carbon_burner", "caustic_jet", "carbonyl_marker", "quench_coil"],
];

export const harkerCatalystExercise = {
  id: "harker-catalyst",
  contentVersion: 2,
  waves: waves.map((wave, index): EncounterDefinition => ({
    id: `harker-catalyst:wave-${index + 1}`,
    contentVersion: 2,
    instanceNamespace: "harker-catalyst",
    map: harkerExerciseMap,
    wave: wave.sort((left, right) => left.tick - right.tick),
    availability: {
      towers: unlocked[Math.min(index, 2)]!,
      equipment: [],
      gasLines: [],
      liquidLines: [],
    },
    maximumTicks: 1800,
    startingMatter: 65,
    startingCoreIntegrity: 100,
    initialTowers: {},
    initialPortalStates: facilityModelForMap(harkerExerciseMap).initialPortalStates(),
    process: null,
  })),
};
