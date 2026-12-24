import { describe, expect, it } from "vitest";
import { LEVEL_DEFINITIONS } from "./config";
import { narrativeSiteForLevel } from "./content/narrativeCampaign";
import { ACT_THREE_REFERENCE_BUILDS } from "./content/playtestPortfolios/actThree";
import { createScenarioGame } from "./simulation";
import { LEVEL_IDS } from "./types";
import { processLineIds } from "./world/instances";

const ACT_THREE_LEVEL_IDS = ["station_14", "vasker_store", "lane_six", "pell_cordon"] as const;

describe("Act III mechanical sites", () => {
  it("binds the complete final act at its authored enemy levels", () => {
    expect(LEVEL_IDS.slice(8)).toEqual(ACT_THREE_LEVEL_IDS);
    for (const levelId of ACT_THREE_LEVEL_IDS) {
      expect(narrativeSiteForLevel(levelId).levelId).toBe(levelId);
      expect(LEVEL_DEFINITIONS[levelId].enemyLevel).toBe(
        narrativeSiteForLevel(levelId).authoredEnemyLevel
      );
    }
  });

  it("produces four distinct blank sites with optional process inventories", () => {
    const games = ACT_THREE_LEVEL_IDS.map((levelId) => createScenarioGame(levelId));
    expect(new Set(games.map(({ encounter }) => JSON.stringify(encounter.map.rooms))).size).toBe(4);
    for (const game of games) {
      const equipment = Object.values(game.encounter.process.rooms).flatMap((room) =>
        Object.values(room.equipment).filter((instance) => instance !== null)
      );
      const stationary = Object.values(game.encounter.process.rooms).reduce(
        (total, room) =>
          total +
          Object.values(room.stationary).reduce((roomTotal, amount) => roomTotal + amount, 0),
        0
      );
      expect(equipment).toEqual([]);
      expect(processLineIds(game.encounter, "gas_line")).toEqual([]);
      expect(processLineIds(game.encounter, "liquid_line")).toEqual([]);
      expect(stationary).toBeGreaterThan(0);
      const palette = LEVEL_DEFINITIONS[game.campaign.levelId].palette;
      expect(game.encounter.availability.equipment.includes("fluorine_cell")).toBe(
        palette.includes("uranium_fluorine")
      );
    }
  });

  it("introduces room-bound uranium at Station 14 and keeps it available on uranium-palette sites", () => {
    for (const levelId of ACT_THREE_LEVEL_IDS) {
      const game = createScenarioGame(levelId);
      const uranium = Object.values(game.encounter.process.rooms).reduce(
        (total, room) => total + room.stationary.uranyl_fluoride,
        0
      );
      if (LEVEL_DEFINITIONS[levelId].palette.includes("uranium_fluorine")) {
        expect(uranium, levelId).toBeGreaterThan(0);
      } else {
        expect(uranium, levelId).toBe(0);
      }
    }
    expect(LEVEL_DEFINITIONS.station_14.featuredReactionIds).toContain(
      "hydrogen_fluoride_electrolysis"
    );
  });

  it("keeps specialist HF feed out of the common gas header", () => {
    for (const levelId of ACT_THREE_LEVEL_IDS) {
      const game = createScenarioGame(levelId);
      expect(game.encounter.process.gasSources.gas_reservoir?.gas.hydrogen_fluoride, levelId).toBe(
        0
      );
      expect(game.encounter.map.rooms.core?.taps.gas.sourceIds, levelId).toEqual(["gas_reservoir"]);
      expect(game.encounter.map.rooms.furnace?.taps.gas.sourceIds, levelId).toEqual([]);
      if (LEVEL_DEFINITIONS[levelId].palette.includes("uranium_fluorine")) {
        expect(
          game.encounter.process.gasSources.specialty_gas_reservoir?.gas.hydrogen_fluoride,
          levelId
        ).toBeGreaterThan(0);
        expect(game.encounter.map.rooms.reservoir?.taps.gas.sourceIds, levelId).toEqual([
          "specialty_gas_reservoir",
        ]);
        expect(game.encounter.map.utilityNodes.specialty_gas_reservoir?.hostRoomId, levelId).toBe(
          "reservoir"
        );
      } else {
        expect(game.encounter.process.gasSources.specialty_gas_reservoir, levelId).toBeUndefined();
      }
    }
  });
});

describe("Act III defense authoring", () => {
  it("authors five tower strategies with one process-assisted alternative", () => {
    for (const levelId of ACT_THREE_LEVEL_IDS) {
      const builds = ACT_THREE_REFERENCE_BUILDS[levelId];
      expect(builds).toHaveLength(5);
      expect(new Set(builds.map(({ archetype }) => archetype)).size).toBe(5);
      expect(
        builds.filter(({ rounds }) =>
          rounds.some(({ commands }) => commands.some(({ type }) => type === "build_connection"))
        )
      ).toHaveLength(1);
      expect(
        builds.every(({ rounds }) =>
          rounds.some(({ commands }) => commands.some(({ type }) => type === "place_tower"))
        )
      ).toBe(true);
    }
  });

  it("ends each site with a supported multi-route formation and concentrates Station 14 on air defense", () => {
    for (const levelId of ACT_THREE_LEVEL_IDS) {
      const finalWave = LEVEL_DEFINITIONS[levelId].rounds.at(-1)?.wave ?? [];
      expect(
        finalWave.some(({ type }) => type === "anchor"),
        levelId
      ).toBe(true);
      if (levelId === "station_14") {
        const air = finalWave.filter(({ routeId }) => routeId === "council_high");
        expect(air.filter(({ type }) => type === "glowbag")).toHaveLength(8);
        expect(air.filter(({ type }) => type === "shear_jelly")).toHaveLength(7);
        expect(new Set(finalWave.map(({ type }) => type)).size).toBe(6);
      } else {
        expect(new Set(finalWave.map(({ type }) => type)).size, levelId).toBe(8);
      }
      expect(new Set(finalWave.map(({ routeId }) => routeId)).size, levelId).toBeGreaterThan(1);
    }
  });
});
