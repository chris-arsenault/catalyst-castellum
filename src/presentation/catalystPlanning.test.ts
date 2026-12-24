import { describe, expect, it } from "vitest";
import { createCatalystExerciseRuntime } from "../game/exercise";
import { createEncounter, createEncounterRuntime, type EncounterCommand } from "../game/tactical";
import { EN_LOCALE } from "../localization/locales/en";
import { createTacticalPresentation } from "./tactical";
import { previewWeapon } from "./towerPlanning";

const gallery = (waveIndex: number) => {
  const runtime = createCatalystExerciseRuntime();
  const context = runtime.context({ ...runtime.create(), waveIndex });
  const engine = createEncounterRuntime(context);
  const presentation = createTacticalPresentation(context, EN_LOCALE);
  let state = createEncounter(context.combat, context.definition);
  let sequence = 0;
  const order = (command: EncounterCommand) => {
    const result = engine.execute(state, { command, tick: 0, sequence: sequence++ });
    expect(result.decision.allowed).toBe(true);
    state = result.state;
  };
  return {
    order,
    installInduction: () =>
      order({
        type: "place_tower",
        chassisId: "caustic_jet",
        anchor: { column: 20, elevation: 15 },
        orientation: "right",
        mountFace: "left_wall",
      }),
    preview: () => {
      const mount = presentation.towerPlanning.planPlacement(
        state,
        { x: 30, elevation: 15.5 },
        "carbonyl_marker",
        "left"
      );
      expect(mount?.allowed).toBe(true);
      const tower = previewWeapon(state, mount!, presentation.towers);
      return presentation.towers.catalystPlan(state, tower, null)!;
    },
    field: () => {
      const tower = Object.values(state.towers).find((t) => t.chassisId === "quench_coil")!;
      return { id: tower.id, plan: presentation.towers.catalystPlan(state, tower, null)! };
    },
  };
};

describe("Harker placement guidance", () => {
  it("warns before paying for an isolated discharge and highlights the shared lane after induction", () => {
    const lane = gallery(1);
    expect(lane.preview()).toMatchObject({ warning: true, shared: [] });
    lane.installInduction();
    expect(lane.preview().warning).toBe(false);
    expect(lane.preview().shared).toHaveLength(4);
  });

  it("shows which way a field changes travel on the current wave's route", () => {
    const lane = gallery(2);
    lane.installInduction();
    lane.order({
      type: "place_tower",
      chassisId: "quench_coil",
      anchor: { column: 29, elevation: 15 },
      orientation: "left",
      mountFace: "right_wall",
    });
    const { id, plan } = lane.field();
    expect(plan.speedsUpMost).toBe(true);
    lane.order({ type: "set_field_mode", towerId: id, mode: "repel" });
    const reversed = lane.field().plan;
    expect(reversed.speedsUpMost).toBe(false);
    expect(reversed.direction).not.toEqual(plan.direction);
    expect(reversed.arrows.map((a) => a.multiplier < 1)).toEqual(
      plan.arrows.map((a) => a.multiplier > 1)
    );
  });
});
