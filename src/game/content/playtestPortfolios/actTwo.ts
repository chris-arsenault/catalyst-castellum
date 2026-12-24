import type {
  CanonicalLevelId,
  GameCommand,
  RoomId,
  TowerChassisId,
  TowerUpgradeId,
} from "../../types";
import type { ReferenceBuildDefinition } from "../playtestPortfolios";
import { buildLine, placeTower, portfolioRound as round, upgradeTower } from "./buildCommands";
import { KETTLEBLACK_REFERENCE_BUILDS } from "./kettleblack";

type Wall = readonly [column: number, elevation: number, face: "left_wall" | "right_wall"];
export interface SiteDefenseGeometry {
  levelId: CanonicalLevelId;
  // Ordered from the approach to the washlock. Each wall has two adjacent mounts.
  walls: readonly [Wall, Wall, Wall, Wall, Wall, Wall, Wall, Wall];
  reserve: readonly GameCommand[];
}

const flash = "flash_chamber";
const jet = "caustic_jet";
const burner = "carbon_burner";
const coil = "quench_coil";
const wash = "wash_head";
const marker = "carbonyl_marker";

type Battery = readonly [
  TowerChassisId,
  TowerChassisId,
  TowerChassisId,
  TowerChassisId,
  TowerChassisId,
  TowerChassisId,
  TowerChassisId,
  TowerChassisId,
];
type Improvements = readonly (readonly [TowerUpgradeId, ...number[]])[];

const defensePlan = (
  site: SiteDefenseGeometry,
  name: string,
  archetype: ReferenceBuildDefinition["archetype"],
  lower: Battery,
  upper: Battery,
  fourth: Improvements,
  fifth: Improvements,
  lines: readonly GameCommand[] = []
): ReferenceBuildDefinition => {
  const mounts = (battery: Battery, rise: number) =>
    site.walls.map(([column, elevation, face], i) =>
      placeTower(
        battery[i]!,
        { column, elevation: elevation + rise },
        face,
        face === "left_wall" ? "right" : "left"
      )
    );
  const improve = (orders: Improvements) =>
    orders.flatMap(([upgradeId, ...ids]) =>
      ids.map((index) => upgradeTower(`tower:${site.levelId}:${index}`, upgradeId))
    );
  const reinforcements = mounts(upper, 1);
  return {
    id: `${site.levelId}_${name}`,
    archetype,
    rounds: [
      round([...mounts(lower, 0), ...reinforcements.slice(0, 4), ...lines]),
      round(reinforcements.slice(4, 6)),
      round(reinforcements.slice(6)),
      round([...improve(fourth), ...site.reserve]),
      round(improve(fifth)),
    ],
  };
};

const directTowerBuilds = (site: SiteDefenseGeometry): ReferenceBuildDefinition[] => [
  defensePlan(
    site,
    "precise_line",
    "precise",
    [jet, flash, jet, flash, flash, jet, flash, flash],
    [flash, jet, jet, flash, flash, jet, flash, flash],
    [
      ["caustic_manifold", 6, 14],
      ["flash_calibration", 4, 7],
    ],
    [
      ["caustic_split", 6, 14],
      ["flash_calibration", 5, 8],
    ]
  ),
  defensePlan(
    site,
    "rapid_service",
    "rapid",
    [jet, jet, jet, jet, wash, jet, jet, wash],
    [jet, jet, jet, jet, flash, wash, flash, jet],
    [["caustic_manifold", 1, 4, 6, 10]],
    [["caustic_split", 1, 4, 6, 10]]
  ),
  defensePlan(
    site,
    "burner_screen",
    "area",
    [burner, burner, jet, jet, burner, burner, flash, jet],
    // The high approach reaches the near hull wall at Vasker and the far one at Pell.
    [
      jet,
      jet,
      jet,
      flash,
      jet,
      flash,
      site.levelId === "vasker_store" ? wash : flash,
      site.levelId === "pell_cut" ? wash : jet,
    ],
    [["burner_focus", 1, 2, 5, 6]],
    [
      ["caustic_manifold", 3, 10],
      ["burner_fan", 1, 5],
      // Calibrate the mid-route guns before Junction's delayed convoy arrives.
      ...(site.levelId === "junction_l6" ? [["flash_calibration", 12, 14] as const] : []),
    ]
  ),
  defensePlan(
    site,
    "controlled_routes",
    "control",
    [coil, jet, jet, coil, flash, flash, wash, flash],
    [jet, flash, jet, flash, jet, flash, jet, jet],
    [
      ["quench_duration", 1, 4],
      ["caustic_manifold", 2, 3, 13, 16],
    ],
    [
      site.levelId === "cordon_41" ? ["caustic_split", 2, 3] : ["caustic_split", 2, 3, 13, 16],
      ["wash_burst", 7],
      ["flash_calibration", 6],
    ]
  ),
];

export const towerPortfolioWithProcessAlternative = (
  site: SiteDefenseGeometry,
  feeds: readonly [RoomId, RoomId]
): ReferenceBuildDefinition[] => [
  ...directTowerBuilds(site),
  defensePlan(
    site,
    "prepared_burners",
    "hybrid",
    [burner, burner, burner, burner, flash, jet, wash, jet],
    [jet, jet, jet, flash, jet, flash, flash, jet],
    [["burner_focus", 1, 2, 3, 4]],
    [
      ["caustic_manifold", 9, 10],
      ["burner_fan", 1, 3],
    ],
    feeds.flatMap((room) => buildLine("gas_line", "core", room))
  ),
];

const cordon: SiteDefenseGeometry = {
  levelId: "cordon_41",
  reserve: [],
  walls: [
    [68, 9, "right_wall"],
    [82, 8, "right_wall"],
    [82, 23, "right_wall"],
    [98, 21, "right_wall"],
    [88, 5, "left_wall"],
    [98, 7, "right_wall"],
    [100, 7, "left_wall"],
    [118, 7, "right_wall"],
  ],
};

export const ACT_TWO_REFERENCE_BUILDS = {
  kettleblack: KETTLEBLACK_REFERENCE_BUILDS,
  cordon_41: [
    ...directTowerBuilds(cordon),
    defensePlan(
      cordon,
      "support_priority",
      "support",
      [marker, jet, jet, marker, wash, jet, wash, flash],
      [jet, flash, jet, jet, flash, jet, jet, flash],
      [
        ["marker_range", 1, 4],
        ["caustic_manifold", 2, 6],
      ],
      [
        ["caustic_split", 2, 6],
        ["wash_burst", 5, 7],
      ]
    ),
  ],
  junction_l6: towerPortfolioWithProcessAlternative(
    {
      levelId: "junction_l6",
      reserve: [],
      walls: [
        [66, 7, "right_wall"],
        [87, 7, "right_wall"],
        [69, 15, "left_wall"],
        [87, 17, "right_wall"],
        [89, 17, "left_wall"],
        [106, 7, "right_wall"],
        [108, 7, "left_wall"],
        [126, 7, "right_wall"],
      ],
    },
    ["reservoir", "lower_intake"]
  ),
  pell_cut: towerPortfolioWithProcessAlternative(
    {
      levelId: "pell_cut",
      reserve: [],
      walls: [
        [66, 7, "right_wall"],
        [68, 8, "left_wall"],
        [84, 6, "right_wall"],
        [84, 20, "right_wall"],
        [86, 20, "left_wall"],
        [102, 7, "right_wall"],
        [104, 7, "left_wall"],
        [122, 7, "right_wall"],
      ],
    },
    ["switchyard", "furnace"]
  ),
} as const satisfies Record<string, readonly ReferenceBuildDefinition[]>;
