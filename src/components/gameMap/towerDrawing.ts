import { Circle, type Graphics } from "pixi.js";
import type { EncounterState } from "../../game/tactical";
import type { EncounterTower } from "../../game/encounter/types";
import { towerMountWorldPoint } from "../../presentation/towerPlanning";
import type { TacticalPresentation } from "../../presentation/tactical";
type TowerPresentation = Pick<
  TacticalPresentation["towers"],
  "definition" | "stats" | "coveredCells"
>;
import { colorNumber, mapViewFor } from "./mapGeometry";
import { drawTowerApparatus, towerDirection } from "./towerGraphics";

export const drawTowerCoverage = (
  graphics: Graphics,
  game: EncounterState,
  tower: EncounterTower,
  color: number,
  towers: TowerPresentation,
  focusedRouteId: string | null
): void => {
  const view = mapViewFor(game.map);
  const stats = towers.stats(tower, game);
  const origin = view.worldToMapPoint(tower.placement.firingOrigin);
  const direction = towerDirection(tower.placement.orientation);
  const center = Math.atan2(direction.y, direction.x);
  const halfArc = (stats.firingArc * Math.PI) / 360;
  graphics
    .moveTo(origin.x, origin.y)
    .arc(origin.x, origin.y, stats.range * view.pixelsPerUnit, center - halfArc, center + halfArc)
    .closePath()
    .fill({ color, alpha: 0.11 })
    .stroke({ color, width: 2, alpha: 0.8 });
  for (const cell of towers.coveredCells(game, tower, focusedRouteId)) {
    const rect = view.gridCellMapRect(cell);
    graphics
      .rect(rect.left + 1, rect.top + 1, rect.width - 2, rect.height - 2)
      .fill({ color: 0x7af2ff, alpha: 0.55 })
      .stroke({ color: 0xadfeff, width: 1.25 });
  }
};

export const drawTower = (
  graphics: Graphics,
  game: EncounterState,
  tower: EncounterTower,
  selected: boolean,
  towers: TowerPresentation,
  focusedRouteId: string | null
): void => {
  graphics.clear();
  const definition = towers.definition(tower.chassisId);
  const color = colorNumber(definition.color);
  if (selected) {
    drawTowerCoverage(graphics, game, tower, color, towers, focusedRouteId);
  }
  drawTowerBody(graphics, game, tower, selected, towers);
};

export const drawTowerBody = (
  graphics: Graphics,
  game: EncounterState,
  tower: EncounterTower,
  selected: boolean,
  towers: TowerPresentation,
  alpha = 1
): void => {
  const view = mapViewFor(game.map);
  const mount = view.worldToMapPoint(towerMountWorldPoint(tower.placement));
  const origin = view.worldToMapPoint(tower.placement.firingOrigin);
  const chassis = { x: (mount.x + origin.x) / 2, y: (mount.y + origin.y) / 2 };
  graphics.hitArea = new Circle(chassis.x, chassis.y, 12);
  const definition = towers.definition(tower.chassisId);
  const color = colorNumber(definition.color);
  const direction = towerDirection(tower.placement.orientation);
  graphics
    .moveTo(mount.x, mount.y)
    .lineTo(chassis.x, chassis.y)
    .stroke({ color, width: 5, alpha: 0.7 * alpha, cap: "round" });
  if (selected) {
    graphics.circle(chassis.x, chassis.y, 15).stroke({ color: 0xe7f1eb, width: 2, alpha: 0.82 });
  }
  drawTowerApparatus(graphics, tower.chassisId, chassis, origin, direction, color, selected, alpha);
  if (tower.cooldown > 0) {
    graphics
      .moveTo(chassis.x, chassis.y - 14)
      .arc(
        chassis.x,
        chassis.y,
        14,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * Math.min(1, tower.cooldown)
      )
      .stroke({ color: 0xd9eadf, width: 2, alpha: 0.55 * alpha });
  }
};
