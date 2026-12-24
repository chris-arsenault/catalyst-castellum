import { describe, expect, it } from "vitest";
import { createCatalystExerciseRuntime, type ExerciseCommand } from "../src/game/exercise";
import { exerciseCommandsSchema } from "./exerciseRunner";
import catalyst from "./fixtures/harker-catalyst-regression.json";
import direct from "./fixtures/harker-direct-regression.json";

// All orders happen during planning. Advance each assault in one batch while carrying
// placements, income and breaches through the full exercise.
const play = (plan: ExerciseCommand[][]) => {
  const runtime = createCatalystExerciseRuntime();
  let state = runtime.create();
  const spend: number[] = [];
  const act = (command: ExerciseCommand) => {
    const result = runtime.execute(state, command);
    expect(result.decision.allowed, JSON.stringify(command)).toBe(true);
    state = result.state;
  };
  for (const commands of plan) {
    if (state.encounter.phase === "defeat") break;
    if (state.encounter.phase === "complete") act({ type: "continue_wave" });
    const budget = state.encounter.matter;
    for (const command of commands) act(command);
    spend.push(budget - state.encounter.matter);
    act({ type: "start_assault" });
    state = runtime.advanceTicks(state, runtime.context(state).definition.maximumTicks);
  }
  return { spend, phase: state.encounter.phase, core: state.encounter.coreIntegrity };
};

const weapon = (
  chassisId: "flash_chamber" | "carbon_burner" | "caustic_jet" | "carbonyl_marker",
  column: number,
  elevation: number,
  wall: "left_wall" | "right_wall"
): ExerciseCommand => ({
  type: "place_tower",
  chassisId,
  anchor: { column, elevation },
  mountFace: wall,
  orientation: wall === "left_wall" ? "right" : "left",
});

const precision = (
  column: number,
  elevation: number,
  wall: "left_wall" | "right_wall"
): ExerciseCommand => weapon("flash_chamber", column, elevation, wall);

const upgrade = (
  towerSequence: number,
  upgradeId: "precision_long" | "precision_rapid"
): ExerciseCommand => ({
  type: "upgrade_tower",
  towerId: `tower:harker-catalyst:${towerSequence}`,
  upgradeId,
});

describe("Harker strategy comparisons", () => {
  it.each(["flash_chamber", "carbon_burner"] as const)(
    "repeating %s on the mixed defense's mounts loses in the finale",
    (chassisId) => {
      const commands = exerciseCommandsSchema.parse(direct);
      const plan = commands
        .filter(({ command }) => command.type === "start_assault")
        .map(({ waveIndex }) =>
          commands.flatMap((input) =>
            input.waveIndex === waveIndex && input.command.type === "place_tower"
              ? [{ ...input.command, chassisId }]
              : []
          )
        );
      const result = play(plan);
      expect(result.spend).toEqual([40, 40, 40, 60, 80]);
      expect(result.phase).toBe("defeat");
    }
  );

  it("precision alone can win through different coverage and selective upgrades", () => {
    const result = play([
      [precision(7, 7, "left_wall"), precision(20, 7, "left_wall"), upgrade(2, "precision_rapid")],
      [precision(31, 5, "left_wall")],
      [precision(51, 7, "right_wall"), precision(31, 6, "left_wall")],
      [
        upgrade(4, "precision_long"),
        precision(40, 12, "right_wall"),
        precision(20, 12, "left_wall"),
      ],
      [
        precision(51, 8, "right_wall"),
        precision(40, 7, "right_wall"),
        precision(40, 13, "right_wall"),
        precision(42, 7, "left_wall"),
        upgrade(11, "precision_rapid"),
      ],
    ]);
    expect(result.spend).toEqual([55, 20, 40, 55, 95]);
    expect(result.phase).toBe("complete");
    expect(result.core).toBeGreaterThan(0);
  });
});

describe("equal-cost tactical choices", () => {
  const opening = [precision(7, 7, "left_wall"), precision(20, 7, "left_wall")];

  it("rewards charging before discharge across the upper gallery", () => {
    const compare = (first: Parameters<typeof weapon>[0], second: Parameters<typeof weapon>[0]) =>
      play([opening, [weapon(first, 20, 15, "left_wall"), weapon(second, 29, 15, "right_wall")]]);
    const pair = compare("caustic_jet", "carbonyl_marker");
    expect(pair.spend).toEqual([40, 40]);
    expect(pair.core).toBe(100);
    const direct = ["flash_chamber", "carbon_burner"] as const;
    const alternatives = [
      compare("carbonyl_marker", "caustic_jet"),
      ...direct.flatMap((left) => direct.map((right) => compare(left, right))),
    ];
    for (const result of alternatives) {
      expect(result.spend).toEqual(pair.spend);
      expect(result.core).toBeLessThan(pair.core);
    }
  });

  it("a shared induction lane at the drop can hold every wave flawlessly", () => {
    const result = play([
      opening,
      [weapon("caustic_jet", 31, 7, "left_wall"), weapon("carbonyl_marker", 40, 7, "right_wall")],
      [weapon("carbon_burner", 31, 5, "left_wall"), precision(51, 7, "right_wall")],
      [
        weapon("carbon_burner", 20, 12, "left_wall"),
        precision(20, 13, "left_wall"),
        precision(40, 12, "right_wall"),
      ],
      [
        weapon("carbon_burner", 40, 13, "right_wall"),
        weapon("carbon_burner", 29, 15, "right_wall"),
        precision(31, 6, "left_wall"),
        precision(51, 8, "right_wall"),
      ],
    ]);
    expect(result.spend).toEqual([40, 40, 40, 60, 80]);
    expect(result.phase).toBe("complete");
    expect(result.core).toBe(100);
  });
  it("reverses the better specialization as the gun moves from a straight run to the ladder", () => {
    const opening = (column: number, id: "precision_long" | "precision_rapid") =>
      play([[precision(column, 7, "left_wall"), upgrade(1, id)]]);
    const long = opening(7, "precision_long");
    const rapid = opening(7, "precision_rapid");
    expect(long.spend).toEqual([35]);
    expect(long.spend).toEqual(rapid.spend);
    expect(long.core).toBeGreaterThan(rapid.core);
    expect(opening(20, "precision_rapid").core).toBeGreaterThan(opening(20, "precision_long").core);
  });

  it("changes the outcome by reversing the field behind the opening induction gun", () => {
    const opening: ExerciseCommand[][] = [[], []];
    for (const { waveIndex, command } of exerciseCommandsSchema.parse(catalyst)) {
      if (waveIndex < 2 && command.type !== "start_assault") opening[waveIndex]!.push(command);
    }
    const field = (elevation: number): ExerciseCommand => ({
      type: "place_tower",
      chassisId: "quench_coil",
      anchor: { column: 7, elevation },
      mountFace: "left_wall",
      orientation: "right",
    });
    const compare = (mode: "attract" | "repel") =>
      play([
        ...opening,
        [field(8), field(9), { type: "set_field_mode", towerId: "tower:harker-catalyst:5", mode }],
      ]);
    const repel = compare("repel");
    const attract = compare("attract");
    expect(repel.spend).toEqual([40, 40, 20]);
    expect(attract.spend).toEqual(repel.spend);
    expect(repel.core).toBeGreaterThan(attract.core);
  });
});
