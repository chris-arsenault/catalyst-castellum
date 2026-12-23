import { describe, expect, it } from "vitest";
import direct from "./fixtures/harker-direct-regression.json";
import catalyst from "./fixtures/harker-catalyst-regression.json";
import { exerciseCommandsSchema, runExercise } from "./exerciseRunner";

describe("authored exercise regression layouts", () => {
  it.each([
    ["direct", direct],
    ["catalyst", catalyst],
  ] as const)(
    "completes %s at equal spend each wave with every input accepted",
    (strategy, commands) => {
      const result = runExercise(exerciseCommandsSchema.parse(commands), {
        ticks: 12000,
        observer: "summary",
        traceLimit: 0,
      });
      expect(result.commands.every((record) => record.decision.allowed)).toBe(true);
      const spend = result.reports.map((_, index) =>
        result.commands
          .filter(({ input }) => input.waveIndex === index)
          .reduce((sum, { decision }) => sum + decision.cost - decision.refund, 0)
      );
      expect(spend).toEqual([40, 40, 40, 60, 80]);
      expect(result.termination).toBe("complete");
      expect(result.waveIndex).toBe(4);
      expect(result.reports).toHaveLength(5);
      expect(result.current.coreIntegrity).toBeGreaterThanOrEqual(70);
      const discharges = result.reports
        .slice(1)
        .map(({ report }) => report.damageBySource.tower_discharge);
      if (strategy === "catalyst") {
        expect(discharges.every((damage) => damage > 0)).toBe(true);
        const fields = Object.values(result.current.catalyst!.fieldByDevice);
        expect(fields).toHaveLength(2);
        expect(fields.every((field) => field.servicedEnemySeconds > 0)).toBe(true);
      } else {
        expect(discharges).toEqual([0, 0, 0, 0]);
      }
      expect(result.unexecutedCommands).toEqual([]);
      expect(result.skippedCommands).toEqual([]);
    }
  );
});
