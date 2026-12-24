import type { Graphics } from "pixi.js";
import {
  enemyWorldPosition,
  type DischargePreview,
  type EncounterState,
  type FieldRouteArrow,
} from "../../game/tactical";
import { mapViewFor, colorNumber, type MapView } from "./mapGeometry";

export const drawPendingAttacks = (g: Graphics, state: EncounterState): void => {
  const view = mapViewFor(state.map);
  for (const attack of state.pendingAttacks) {
    const point = view.worldToMapPoint(attack.position);
    if (attack.strategy === "projectile") {
      const origin = view.worldToMapPoint(attack.source.origin);
      const dx = point.x - origin.x;
      const dy = point.y - origin.y;
      const trail = Math.min(1, 22 / Math.max(1, Math.hypot(dx, dy)));
      g.moveTo(point.x - dx * trail, point.y - dy * trail)
        .lineTo(point.x, point.y)
        .stroke({ color: colorNumber(attack.source.color), width: 6, alpha: 0.42, cap: "round" });
      g.moveTo(point.x - dx * trail * 0.6, point.y - dy * trail * 0.6)
        .lineTo(point.x, point.y)
        .stroke({ color: 0xfffadf, width: 2, alpha: 0.95 });
    }
    g.circle(point.x, point.y, attack.strategy === "lobbed" ? 5 : 3).fill({
      color: colorNumber(attack.source.color),
      alpha: 0.95,
    });
  }
};

export const drawDischargePulses = (g: Graphics, state: EncounterState): void => {
  const view = mapViewFor(state.map);
  for (const pulse of state.catalyst?.pulses ?? []) {
    const age = state.elapsed - pulse.elapsed;
    if (age < 0 || age > 0.25) continue;
    const alpha = 1 - age / 0.25;
    let from = view.worldToMapPoint(pulse.origin);
    for (const target of pulse.targets) {
      const point = view.worldToMapPoint(target.position);
      const dx = point.x - from.x;
      const dy = point.y - from.y;
      const bend = Math.min(0.12, 6 / Math.max(1, Math.hypot(dx, dy)));
      const spark = [
        from.x,
        from.y,
        from.x + 0.43 * dx - dy * bend,
        from.y + 0.43 * dy + dx * bend,
        from.x + 0.54 * dx + dy * bend,
        from.y + 0.54 * dy - dx * bend,
        point.x,
        point.y,
      ];
      g.moveTo(from.x, from.y)
        .lineTo(point.x, point.y)
        .stroke({ color: 0x826aff, width: 12, alpha: 0.24 * alpha });
      g.poly(spark, false).stroke({ color: 0x72d7e3, width: 5, alpha: 0.8 * alpha });
      g.poly(spark, false).stroke({ color: 0xf6ffff, width: 2, alpha });
      g.circle(point.x, point.y, 6 + age * 44).stroke({ color: 0xd6ccff, width: 2, alpha });
      g.circle(point.x, point.y, 4).fill({ color: 0xf6ffff, alpha });
      from = point;
    }
  }
};

export const drawFieldArrows = (
  g: Graphics,
  arrows: readonly FieldRouteArrow[],
  view: MapView,
  alpha: number
): void => {
  for (const arrow of arrows) {
    const start = view.worldToMapPoint(arrow.origin);
    const length = 1.2 * arrow.multiplier;
    const end = view.worldToMapPoint({
      x: arrow.origin.x + arrow.tangent.x * length,
      elevation: arrow.origin.elevation + arrow.tangent.elevation * length,
    });
    const nonBoost = arrow.multiplier < 1 ? 0x67bdff : 0xcecdc1;
    const color = arrow.multiplier > 1 ? 0xffb02f : nonBoost;
    // Separate the speed cue from the orange route and gold shared cells.
    g.moveTo(start.x, start.y)
      .lineTo(end.x, end.y)
      .stroke({ color: 0x091715, width: 7, alpha, cap: "round" });
    g.circle(start.x, start.y, 5)
      .fill({ color: 0x091715, alpha })
      .stroke({ color, width: 1.5, alpha });
    g.moveTo(start.x, start.y).lineTo(end.x, end.y).stroke({ color, width: 2.5, alpha });
    const angle = Math.atan2(end.y - start.y, end.x - start.x);
    g.moveTo(end.x - 6 * Math.cos(angle - 0.55), end.y - 6 * Math.sin(angle - 0.55))
      .lineTo(end.x, end.y)
      .lineTo(end.x - 6 * Math.cos(angle + 0.55), end.y - 6 * Math.sin(angle + 0.55))
      .stroke({ color, width: 2, alpha });
  }
};

const enemyPoint = (state: EncounterState, id: number) => {
  const enemy = state.enemies.find((candidate) => candidate.id === id);
  return enemy ? mapViewFor(state.map).worldToMapPoint(enemyWorldPosition(enemy)) : null;
};

export const drawDischargePreview = (
  g: Graphics,
  state: EncounterState,
  preview: DischargePreview
): void => {
  const tower = state.towers[preview.sourceId];
  if (!tower) return;
  let previous = mapViewFor(state.map).worldToMapPoint(tower.placement.firingOrigin);
  for (const id of preview.chainEnemyIds) {
    const point = enemyPoint(state, id);
    if (!point) continue;
    g.moveTo(previous.x, previous.y)
      .lineTo(point.x, point.y)
      .stroke({ color: 0xd6ccff, width: 2, alpha: 0.65 });
    g.circle(point.x, point.y, id === preview.seedEnemyId ? 11 : 8).stroke({
      color: 0xd6ccff,
      width: 2,
    });
    previous = point;
  }
  drawBlockedLinks(g, state, preview);
};

const drawBlockedLinks = (g: Graphics, state: EncounterState, preview: DischargePreview): void => {
  for (const link of preview.blockedLinks) {
    const from = enemyPoint(state, link.fromEnemyId),
      to = enemyPoint(state, link.toEnemyId);
    if (!from || !to) continue;
    const x = (from.x + to.x) / 2,
      y = (from.y + to.y) / 2;
    g.moveTo(x - 5, y - 5)
      .lineTo(x + 5, y + 5)
      .moveTo(x - 5, y + 5)
      .lineTo(x + 5, y - 5)
      .stroke({ color: 0xed806b, width: 2 });
  }
};
