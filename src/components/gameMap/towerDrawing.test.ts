import { Graphics } from "pixi.js";
import { describe, expect, it, vi } from "vitest";
import { towerVariantFixture } from "../../presentation/__fixtures__/towerVariant";
import { createTacticalPresentation } from "../../presentation/tactical";
import { EN_LOCALE } from "../../localization/locales/en";
import { campaignEncounterContext } from "../../game/tactical";
import { gridCellToWorldPoint } from "../../game/spatial";
import { drawTower } from "./towerDrawing";
import { mapViewFor } from "./mapGeometry";

describe("variant tower drawing", () => {
  it("draws the injected color, arc, range and coverage eligibility", () => {
    const { runtime, game, tower } = towerVariantFixture();
    const context = campaignEncounterContext(game, runtime.definition);
    const service = createTacticalPresentation(context, EN_LOCALE).towers;
    const towers = { ...service, coveredCells: vi.fn(service.coveredCells) };
    const graphics = new Graphics();
    const arc = vi.spyOn(graphics, "arc");
    const stroke = vi.spyOn(graphics, "stroke");
    drawTower(graphics, game.encounter, tower, true, towers, null);
    const coverageArc = arc.mock.calls[0]!;
    expect(coverageArc[2]).toBe(5 * mapViewFor(game.encounter.map).pixelsPerUnit);
    expect(coverageArc[4]! - coverageArc[3]!).toBeCloseTo(Math.PI / 2);
    expect(stroke).toHaveBeenCalledWith(expect.objectContaining({ color: 0x123abc }));
    const covered = towers.coveredCells.mock.results[0]!.value;
    const graph = game.encounter.map.routeGraph;
    const route = graph.routes[context.definition.wave[0]!.routeId]!;
    const expected = route.edgeIds
      .flatMap((id) => graph.edges[id]!.cells)
      .filter((cell) =>
        runtime.queries.towerCoversPoint(
          game.encounter,
          tower,
          gridCellToWorldPoint(cell),
          "ground"
        )
      );
    expect(covered).toEqual(expected);
    graphics.destroy();
  });
});
