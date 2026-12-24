import { architecturalConnections } from "../../game/world/map";
import type { ArchitecturalConnection, WorldMap } from "../../game/world/map";
import type { Graphics } from "pixi.js";
import type { FacilityPortalState } from "../../game/types";
import { mapViewFor, type MapView } from "./mapGeometry";

type FacilityPortal = ArchitecturalConnection;

/** Survey marks, dimension lines and utility runs behind the carriage. */
export const drawBackdrop = (graphics: Graphics, map: WorldMap): void => {
  const { left, top, width, height } = mapViewFor(map).battlefieldBounds;
  const right = left + width;
  const bottom = top + height;
  graphics.clear();
  for (const x of [left, right]) {
    graphics
      .moveTo(x, top - 122)
      .lineTo(x, bottom + 104)
      .stroke({ color: 0x557978, width: 1.5, alpha: 0.36 });
    for (const y of [top - 105, bottom + 96]) {
      graphics.circle(x, y, 6).stroke({ color: 0x315657, width: 1.5, alpha: 0.6 });
      graphics
        .moveTo(x - 12, y)
        .lineTo(x + 12, y)
        .stroke({ color: 0x315657, width: 1.5, alpha: 0.6 });
    }
  }
  for (const y of [top - 105, bottom + 96]) {
    graphics
      .moveTo(left - 26, y)
      .lineTo(right + 26, y)
      .stroke({ color: 0x436d6c, width: 1, alpha: 0.56 });
    for (let i = 0; i < width; i += 16) {
      graphics
        .moveTo(left + i, y)
        .lineTo(left + i, y + (i % 80 ? 4 : 9))
        .stroke({ color: 0x436d6c, width: 1, alpha: 0.52 });
    }
  }
  const rooms = Object.values(map.rooms);
  for (const room of rooms) {
    const rect = mapViewFor(map).roomMapRect(room.id);
    const x = rect.center.x;
    const y = rect.top;
    graphics.roundRect(x - 9, y - 11, 18, 12, 3).fill({ color: 0x224445 });
    graphics.roundRect(x - 6, y - 13, 12, 3, 1).fill({ color: 0xbb7741 });
    for (const offset of [0, 6]) {
      graphics
        .moveTo(x, y + offset)
        .bezierCurveTo(x, y - 68, x + 50, y - 48, x + 48, y + offset)
        .stroke({ color: 0x315759, width: 2, alpha: 0.65 });
    }
  }
};
const drawPortalFlowArrow = (
  graphics: Graphics,
  view: MapView,
  portal: FacilityPortal,
  flow: number,
  color: number,
  offset: number
): void => {
  if (Math.abs(flow) < 0.001) return;
  const fromRect = view.gridCellMapRect(flow > 0 ? portal.endpoints[0] : portal.endpoints[1]);
  const toRect = view.gridCellMapRect(flow > 0 ? portal.endpoints[1] : portal.endpoints[0]);
  const from = { x: fromRect.left + fromRect.width / 2, y: fromRect.top + fromRect.height / 2 };
  const to = { x: toRect.left + toRect.width / 2, y: toRect.top + toRect.height / 2 };
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  if (length <= 0) return;
  const unit = { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
  const perpendicular = { x: -unit.y, y: unit.x };
  const midpoint = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
  const start = {
    x: midpoint.x - unit.x * 8 + perpendicular.x * offset,
    y: midpoint.y - unit.y * 8 + perpendicular.y * offset,
  };
  const end = {
    x: midpoint.x + unit.x * 8 + perpendicular.x * offset,
    y: midpoint.y + unit.y * 8 + perpendicular.y * offset,
  };
  graphics
    .moveTo(start.x, start.y)
    .lineTo(end.x, end.y)
    .stroke({
      color,
      width: Math.min(4, 1.5 + Math.sqrt(Math.abs(flow))),
      alpha: 0.92,
    });
  graphics
    .poly([
      end.x,
      end.y,
      end.x - unit.x * 5 + perpendicular.x * 3,
      end.y - unit.y * 5 + perpendicular.y * 3,
      end.x - unit.x * 5 - perpendicular.x * 3,
      end.y - unit.y * 5 - perpendicular.y * 3,
    ])
    .fill({ color, alpha: 0.92 });
};

const drawPortalFlows = (
  graphics: Graphics,
  view: MapView,
  portal: FacilityPortal,
  portalState: FacilityPortalState | undefined
): void => {
  if (!portalState || portalState.sealed || !portalState.open) return;
  drawPortalFlowArrow(graphics, view, portal, portalState.lastGasFlow, 0x6ad9b4, -3);
  drawPortalFlowArrow(graphics, view, portal, portalState.lastLiquidFlow, 0x50b7f6, 3);
};

export const drawFacilityPortalFlows = (
  graphics: Graphics,
  map: WorldMap,
  portalStates: Readonly<Record<string, FacilityPortalState>>
): void => {
  const view = mapViewFor(map);
  graphics.clear();
  for (const portal of architecturalConnections(map)) {
    const state = portalStates[portal.id];
    drawPortalFlows(graphics, view, portal, state);
  }
};
