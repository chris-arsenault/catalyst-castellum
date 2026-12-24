import type { ReferenceBuildDefinition } from "../playtestPortfolios";
import { towerPortfolioWithProcessAlternative } from "./actTwo";
import { placeTower } from "./buildCommands";

export const ACT_THREE_REFERENCE_BUILDS = {
  station_14: towerPortfolioWithProcessAlternative(
    {
      levelId: "station_14",
      reserve: [],
      walls: [
        [72, 3, "right_wall"],
        [74, 6, "left_wall"],
        [87, 2, "right_wall"],
        [87, 19, "right_wall"],
        [89, 19, "left_wall"],
        [104, 7, "right_wall"],
        [106, 7, "left_wall"],
        [124, 7, "right_wall"],
      ],
    },
    ["gallery", "switchyard"]
  ),
  vasker_store: towerPortfolioWithProcessAlternative(
    {
      levelId: "vasker_store",
      reserve: [],
      walls: [
        [74, 10, "right_wall"],
        [74, 24, "right_wall"],
        [76, 25, "left_wall"],
        [89, 12, "right_wall"],
        [91, 7, "left_wall"],
        [108, 7, "right_wall"],
        [110, 7, "left_wall"],
        [128, 7, "right_wall"],
      ],
    },
    ["switchyard", "gallery"]
  ),
  lane_six: towerPortfolioWithProcessAlternative(
    {
      levelId: "lane_six",
      reserve: [],
      walls: [
        [65, 6, "right_wall"],
        [67, 6, "left_wall"],
        [88, 5, "right_wall"],
        [88, 18, "right_wall"],
        [90, 18, "left_wall"],
        [112, 7, "right_wall"],
        [114, 7, "left_wall"],
        [132, 7, "right_wall"],
      ],
    },
    ["switchyard", "gallery"]
  ),
  pell_cordon: towerPortfolioWithProcessAlternative(
    {
      levelId: "pell_cordon",
      // The fourth ingress opens in the gallery, beyond the first three walls.
      reserve: [
        placeTower("caustic_jet", { column: 110, elevation: 9 }, "right_wall", "left"),
        placeTower("flash_chamber", { column: 112, elevation: 7 }, "left_wall", "right"),
      ],
      walls: [
        [27, 7, "right_wall"],
        [47, 7, "right_wall"],
        [69, 7, "right_wall"],
        [71, 7, "left_wall"],
        [89, 7, "right_wall"],
        [91, 7, "left_wall"],
        [110, 7, "right_wall"],
        [130, 7, "right_wall"],
      ],
    },
    ["switchyard", "furnace"]
  ),
} as const satisfies Record<string, readonly ReferenceBuildDefinition[]>;
