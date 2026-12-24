import { describe, expect, it } from "vitest";
import { buildLine, install, placeTower } from "./content/playtestPortfolios/buildCommands";
import { GAS_LOCAL_PORT_RATE, refillLocalJunctions } from "./engine/junctions";
import { DEFAULT_GAME_RUNTIME as runtime } from "./runtime";
import { campaignEncounterContext, createEncounterRuntime, previewTowerSupply } from "./tactical";
import type { GameCommand } from "./types";

const prepare = (commands: readonly GameCommand[]) => {
  let state = runtime.createScenario("pell_cut");
  for (const command of [{ type: "begin_level" } as const, ...commands]) {
    const result = runtime.execute(state, command);
    expect(result.accepted, JSON.stringify(command)).toBe(true);
    state = result.state;
  }
  return state;
};

const burner = (column: number, elevation: number) =>
  placeTower("carbon_burner", { column, elevation }, "right_wall", "left");

describe("Pell Cut hydrogen supply", () => {
  it("prioritizes both separator headers over room air, conserving inventory and sharing port capacity", () => {
    const state = prepare([
      install("lower_intake", "socket_a", "membrane_cell"),
      ...buildLine("gas_line", "lower_intake", "furnace"),
    ]);
    const { encounter } = state;
    const room = encounter.process.rooms.lower_intake!;
    const outputs = room.equipment.socket_a!.operation!.outputs;
    const hydrogen = outputs.cathode_header;
    const chlorine = outputs.anode_header;
    if (hydrogen?.phase !== "gas" || chlorine?.phase !== "gas")
      throw new Error("Missing separator headers");
    hydrogen.gas.hydrogen = 2;
    chlorine.gas.chlorine = 1;
    const junction = encounter.process.gasJunctions.lower_intake!.gas;
    const atmosphere = structuredClone(room.gas);
    refillLocalJunctions(encounter, 1, {
      ...campaignEncounterContext(state, runtime.definition).definition.process,
      map: encounter.map,
    });
    expect(junction.hydrogen).toBeCloseTo((GAS_LOCAL_PORT_RATE * 2) / 3, 9);
    expect(junction.chlorine).toBeCloseTo(GAS_LOCAL_PORT_RATE / 3, 9);
    expect(hydrogen.gas.hydrogen + junction.hydrogen).toBeCloseTo(2, 9);
    expect(chlorine.gas.chlorine + junction.chlorine).toBeCloseTo(1, 9);
    expect(room.gas).toEqual(atmosphere);
  });

  it(
    "delivers real tank fuel and beats an extra Flash Chamber at the same spend",
    { timeout: 60_000 },
    () => {
      const towers = [burner(66, 7), burner(102, 18)];
      const piped = prepare([
        ...towers,
        ...buildLine("gas_line", "core", "switchyard"),
        ...buildLine("gas_line", "core", "gallery"),
      ]);
      const direct = prepare([
        ...towers,
        placeTower("flash_chamber", { column: 84, elevation: 5 }, "right_wall", "left"),
      ]);
      expect(piped.encounter.matter).toBe(direct.encounter.matter);
      const tower = Object.values(piped.encounter.towers)[0]!;
      const context = campaignEncounterContext(piped, runtime.definition);
      expect(previewTowerSupply(piped.encounter, tower, context)).toMatchObject({
        mode: "direct",
        destinationRoomId: "switchyard",
        storedAmount: 0,
        perShot: 0.5,
      });
      const play = (state: typeof piped) => {
        const assault = runtime.execute(state, { type: "start_assault" });
        expect(assault.accepted).toBe(true);
        const simulation = createEncounterRuntime(
          campaignEncounterContext(state, runtime.definition)
        );
        return simulation.advanceTicks(assault.state.encounter, 600).state;
      };
      const assisted = play(piped);
      const extraGun = play(direct);
      expect(assisted.phase).toBe("complete");
      expect(assisted.towers[tower.id]!.damageDealt).toBeGreaterThan(
        extraGun.towers[tower.id]!.damageDealt
      );
      expect(assisted.coreIntegrity).toBeGreaterThan(extraGun.coreIntegrity);
    }
  );
});
