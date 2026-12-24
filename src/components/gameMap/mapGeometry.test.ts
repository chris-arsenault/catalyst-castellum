import { describe, expect, it } from "vitest";
import { DEFAULT_GAME_RUNTIME } from "../../game/runtime";
import { LEVEL_IDS } from "../../game/types";
import { gridCellToWorldPoint } from "../../game/spatial";
import {
  mapViewFor,
  VIEWPORT_WIDTH,
  VIEWPORT_HEIGHT,
  mapRenderResolution,
  MAX_RENDER_RESOLUTION,
} from "./mapGeometry";

describe("map render resolution", () => {
  it("honors high-density displays up to the map performance ceiling", () => {
    expect(mapRenderResolution(undefined)).toBe(1);
    expect(mapRenderResolution(1.5)).toBe(1.5);
    expect(mapRenderResolution(3)).toBe(MAX_RENDER_RESOLUTION);
  });
});

describe("campaign framing", () => {
  it.each(LEVEL_IDS)("keeps all %s entrances, routes and rooms between map controls", (level) => {
    const { map } = DEFAULT_GAME_RUNTIME.createScenario(level).encounter;
    const view = mapViewFor(map);
    const camera = view.battlefieldCamera;
    const points = Object.values(map.routeGraph.edges).flatMap((edge) =>
      edge.cells.map(gridCellToWorldPoint)
    );
    for (const { bounds } of Object.values(map.rooms)) {
      points.push(
        { x: bounds.column, elevation: bounds.elevation },
        { x: bounds.column + bounds.width, elevation: bounds.elevation + bounds.height }
      );
    }
    const visible = points.map((point) => view.worldToViewportPoint(point, camera));
    expect(
      visible.every(
        ({ x, y }) => x >= 35 && x <= VIEWPORT_WIDTH - 35 && y >= 111 && y <= VIEWPORT_HEIGHT - 111
      )
    ).toBe(true);
  });
});
