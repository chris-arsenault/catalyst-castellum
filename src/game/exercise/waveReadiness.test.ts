import { expect, it } from "vitest";
import {
  createCatalystExerciseRuntime,
  type ExerciseCommand,
  type ExerciseState,
} from "../exercise";
import type { TowerChassisId } from "../types";

const runtime = createCatalystExerciseRuntime();
const execute = (state: ExerciseState, command: ExerciseCommand): ExerciseState => {
  const result = runtime.execute(state, command);
  expect(result.decision.allowed).toBe(true);
  return result.state;
};
const install = (state: ExerciseState, chassisId: TowerChassisId, column: number, elevation = 7) =>
  execute(state, {
    type: "place_tower",
    chassisId,
    anchor: { column, elevation },
    mountFace: column === 18 || column === 29 ? "right_wall" : "left_wall",
    orientation: column === 18 || column === 29 ? "left" : "right",
  });
const finish = (state: ExerciseState) =>
  runtime.advanceTicks(execute(state, { type: "start_assault" }), 1800);
const opening = () =>
  finish(install(install(runtime.create(), "flash_chamber", 7), "flash_chamber", 20));

it("gives a moved last-shot weapon the same opening shot as a fresh purchase", () => {
  const result = opening();
  const last = Object.values(result.encounter.towers).find((tower) => tower.cooldown > 0)!;
  const next = execute(result, { type: "continue_wave" });
  const mount = {
    anchor: { column: 5, elevation: 7 },
    mountFace: "right_wall",
    orientation: "left",
  } as const;
  const moved = execute(next, { type: "move_tower", towerId: last.id, ...mount });
  const rebuilt = execute(execute(next, { type: "dismantle_tower", towerId: last.id }), {
    type: "place_tower",
    chassisId: last.chassisId,
    ...mount,
  });
  for (const state of [moved, rebuilt]) {
    expect(state.encounter.matter).toBe(next.encounter.matter);
    const wave = execute(state, { type: "start_assault" });
    const { encounter } = runtime.advanceTicks(
      wave,
      runtime.context(wave).definition.wave[0]!.tick
    );
    const weapon = Object.values(encounter.towers).find((t) => t.placement.anchor.column === 5);
    expect(weapon?.shots).toBe(1);
  }
});

it("rearms discharge and repeats field startup while preserving polarity", () => {
  let state = execute(opening(), { type: "continue_wave" });
  state = install(install(state, "caustic_jet", 18), "carbonyl_marker", 29);
  state = execute(finish(state), { type: "continue_wave" });
  state = install(install(state, "carbon_burner", 31, 5), "quench_coil", 31, 16);
  const towerId = Object.keys(state.encounter.towers).at(-1)!;
  state = execute(state, { type: "set_field_mode", towerId, mode: "repel" });
  const next = execute(finish(state), { type: "continue_wave" });
  const { elapsed, catalyst } = next.encounter;
  expect(catalyst!.devices[towerId]).toEqual({
    kind: "field",
    mode: "repel",
    activatesAt: elapsed + 1,
  });
  expect(Object.values(catalyst!.devices)).toContainEqual({ kind: "discharge", readyAt: elapsed });
  expect(runtime.load(runtime.save(next))).toEqual(next);
});
