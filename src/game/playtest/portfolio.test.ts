import { describe, expect, it } from "vitest";
import { LEVEL_DEFINITIONS } from "../config";
import {
  LEVEL_FAILURE_CONTROL_BUILDS,
  LEVEL_PLAYTEST_PORTFOLIOS,
} from "../content/playtestPortfolios";
import { DAMAGE_SOURCE_IDS, type DamageSourceId } from "../types";
import { cellKey } from "../spatial";
import { createScenarioGame } from "../simulation";
import { architecturalConnections, portalOpeningCells } from "../world/map";
import { placeTower } from "../content/playtestPortfolios/buildCommands";
import { failureControlPlans, referencePlans } from "./policies";
import { evaluateDiversity, runPlan } from "./runner";
import type { BuildArchetypeId, PlaytestResult } from "./types";

const sourceTotals = (): Record<DamageSourceId, number> =>
  Object.fromEntries(DAMAGE_SOURCE_IDS.map((sourceId) => [sourceId, 0])) as Record<
    DamageSourceId,
    number
  >;

const result = (
  planName: string,
  archetype: BuildArchetypeId,
  buildSignature: string
): PlaytestResult => ({
  levelId: "morrow_pocket",
  planName,
  archetype,
  success: true,
  terminalPhase: "level_complete",
  coreIntegrity: 100,
  roundsCleared: 5,
  killed: 1,
  breached: 0,
  coreDamage: 0,
  fieldDamageAbsorbed: 0,
  fieldDamageAbsorbedBySource: sourceTotals(),
  damageBySource: sourceTotals(),
  killsBySource: sourceTotals(),
  damageByChannel: { atmosphere: 0, corrosion: 0, heat: 0, pressure: 0, radiation: 0 },
  matterSpent: 10,
  buildProfile: {
    towers: [],
    equipment: [],
    enabledGasLines: [],
    enabledLiquidLines: [],
    activeDamageSources: [],
  },
  buildSignature,
  plannedActions: 1,
  acceptedActions: 1,
  rejectedActions: 0,
  simulatedSeconds: 10,
  stable: true,
  reports: [],
});

describe("reference-build portfolios", () => {
  it("covers every mechanical level with valid round-aware plans", () => {
    expect(Object.keys(LEVEL_PLAYTEST_PORTFOLIOS)).toEqual(Object.keys(LEVEL_DEFINITIONS));
    expect(Object.keys(LEVEL_FAILURE_CONTROL_BUILDS)).toEqual(Object.keys(LEVEL_DEFINITIONS));
    for (const [levelId, portfolio] of Object.entries(LEVEL_PLAYTEST_PORTFOLIOS)) {
      expect(portfolio.levelId).toBe(levelId);
      expect(portfolio.referenceBuilds.length, levelId).toBeGreaterThanOrEqual(
        portfolio.requirements.minimumPassingBuilds
      );
      expect(new Set(portfolio.referenceBuilds.map(({ id }) => id)).size, levelId).toBe(
        portfolio.referenceBuilds.length
      );
      for (const build of portfolio.referenceBuilds) {
        expect(build.rounds.length, `${levelId}.${build.id}`).toBeLessThanOrEqual(
          LEVEL_DEFINITIONS[portfolio.levelId].rounds.length
        );
      }
    }
  });

  it("makes Morrow Pocket the first five-strategy diversity target", () => {
    const portfolio = LEVEL_PLAYTEST_PORTFOLIOS.morrow_pocket;
    expect(portfolio.requirements).toEqual({
      minimumPassingBuilds: 5,
      minimumPassingArchetypes: 5,
      minimumDistinctSignatures: 5,
    });
    expect(new Set(portfolio.referenceBuilds.map(({ archetype }) => archetype)).size).toBe(5);
    expect(
      portfolio.referenceBuilds.some(({ rounds }) =>
        rounds.slice(1).some((round) => round.commands.length > 0)
      )
    ).toBe(true);
  });

  it("keeps every reference tower outside architectural openings", () => {
    for (const portfolio of Object.values(LEVEL_PLAYTEST_PORTFOLIOS)) {
      const map = createScenarioGame(portfolio.levelId).encounter.map;
      const openings = new Set(
        architecturalConnections(map)
          .flatMap((portal) => [
            ...portalOpeningCells(map, portal, 0),
            ...portalOpeningCells(map, portal, 1),
          ])
          .map(cellKey)
      );
      for (const build of portfolio.referenceBuilds) {
        const placements = build.rounds.flatMap((round, roundIndex) =>
          round.commands.flatMap((command) =>
            command.type === "place_tower"
              ? [{ anchor: command.anchor, roundNumber: roundIndex + 1 }]
              : []
          )
        );
        for (const placement of placements) {
          expect(
            openings.has(cellKey(placement.anchor)),
            `${portfolio.levelId}.${build.id}.round-${placement.roundNumber}`
          ).toBe(false);
        }
      }
    }
  });
});

describe("playtest reports", () => {
  it("exercises the optional Acid-Caustic reaction in Twelve-Cask", () => {
    const plan = referencePlans("twelve_cask")[0];
    if (!plan) throw new Error("Twelve-Cask reference plan is missing.");
    const playtest = runPlan("twelve_cask", plan);
    expect(playtest.success).toBe(true);
    expect(playtest.damageBySource.tower_acid).toBeGreaterThan(0);
    expect(playtest.damageBySource.tower_caustic).toBeGreaterThan(0);
    expect(playtest.damageBySource.tower_neutralization).toBeGreaterThan(0);
  }, 15_000);

  it("rewards adapting to Kettleblack’s final air rush at equal spend", () => {
    const plan = referencePlans("kettleblack").find((order) => order.archetype === "rapid")!;
    const reinforce = (id: "wash_head" | "caustic_jet", columns: number[]) =>
      runPlan("kettleblack", {
        ...plan,
        rounds: plan.rounds.map((round, index) =>
          index === 4
            ? {
                commands: [
                  ...round.commands,
                  ...columns.map((column) =>
                    placeTower(id, { column, elevation: 8 }, "left_wall", "right")
                  ),
                ],
              }
            : round
        ),
      });
    const air = reinforce("wash_head", [29, 84]);
    const spray = reinforce("caustic_jet", [29, 84, 102]);
    expect(air.rejectedActions + spray.rejectedActions).toBe(0);
    expect(air.matterSpent).toBe(spray.matterSpent);
    expect(air.reports.at(-1)?.breached).toBe(0);
    expect(spray.reports.at(-1)?.breached).toBeGreaterThan(0);
    expect(air.coreIntegrity).toBeGreaterThan(spray.coreIntegrity);
  }, 60_000);

  it("counts the single weapon purchased on a loss even when the final wave has kills", () => {
    const [plan] = failureControlPlans("claim_8_delta");
    const playtest = runPlan("claim_8_delta", plan!);
    expect(playtest.terminalPhase).toBe("defeat");
    expect(playtest.rejectedActions).toBe(0);
    const last = playtest.reports.at(-1)!;
    expect(last.matterHarvested).toBeGreaterThan(0);
    const towers = Object.values(last.towers);
    expect(towers).toHaveLength(1);
    expect(playtest.matterSpent).toBe(towers[0]!.matterInvested);
  }, 15_000);
});

describe("diversity evaluation", () => {
  const requirements = {
    minimumPassingBuilds: 2,
    minimumPassingArchetypes: 2,
    minimumDistinctSignatures: 2,
  };

  it("rejects authored labels that resolve to the same physical build", () => {
    const evaluation = evaluateDiversity(requirements, [
      result("flash", "burst", "same-physical-build"),
      result("acid", "continuous", "same-physical-build"),
    ]);
    expect(evaluation.passingBuilds).toBe(2);
    expect(evaluation.passingArchetypes).toEqual(["burst", "continuous"]);
    expect(evaluation.distinctPassingSignatures).toBe(1);
    expect(evaluation.satisfied).toBe(false);
  });

  it("accepts stable passing builds with distinct physical signatures", () => {
    const evaluation = evaluateDiversity(requirements, [
      result("flash", "burst", "flash-network"),
      result("acid", "continuous", "acid-network"),
    ]);
    expect(evaluation.satisfied).toBe(true);
    expect(evaluation.issues).toEqual([]);
  });
});
