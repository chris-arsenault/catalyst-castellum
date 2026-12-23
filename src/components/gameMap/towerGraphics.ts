import type { Graphics } from "pixi.js";
import type { TowerAttackEvent, TowerChassisId, TowerOrientation } from "../../game/types";

interface Point {
  x: number;
  y: number;
}

export const towerDirection = (orientation: TowerOrientation): Point => {
  if (orientation === "left") return { x: -1, y: 0 };
  if (orientation === "right") return { x: 1, y: 0 };
  if (orientation === "up") return { x: 0, y: -1 };
  return { x: 0, y: 1 };
};

const pointAt = (center: Point, direction: Point, forward: number, side = 0): Point => ({
  x: center.x + direction.x * forward - direction.y * side,
  y: center.y + direction.y * forward + direction.x * side,
});

const line = (
  graphics: Graphics,
  from: Point,
  to: Point,
  color: number,
  width: number,
  alpha: number
): void => {
  graphics.moveTo(from.x, from.y).lineTo(to.x, to.y).stroke({ color, width, alpha, cap: "round" });
};

const shell = (
  graphics: Graphics,
  center: Point,
  color: number,
  selected: boolean,
  alpha: number
): void => {
  graphics
    .circle(center.x, center.y, 10)
    .fill({ color: 0x0b1713, alpha: 0.98 * alpha })
    .stroke({ color, width: selected ? 3 : 2, alpha: 0.96 * alpha });
};

const silhouette = (
  graphics: Graphics,
  center: Point,
  direction: Point,
  points: readonly [number, number][]
) =>
  graphics.poly(
    points.flatMap(([forward, side]) => {
      const { x, y } = pointAt(center, direction, forward, side);
      return [x, y];
    }),
    true
  );

const drawFlashChamber = (
  graphics: Graphics,
  center: Point,
  direction: Point,
  color: number,
  selected: boolean,
  alpha: number
): void => {
  const muzzle = pointAt(center, direction, 19);
  line(graphics, center, muzzle, 0x091715, 9, alpha);
  line(graphics, center, muzzle, color, 5, alpha);
  line(graphics, center, muzzle, 0xfffadf, 1.5, alpha);
  line(
    graphics,
    pointAt(muzzle, direction, 0, -3),
    pointAt(muzzle, direction, 0, 3),
    0xa9beb0,
    4,
    alpha
  );
  shell(graphics, center, color, selected, alpha);
  graphics.circle(center.x, center.y, 6).stroke({ color, width: 2, alpha });
  graphics.circle(center.x, center.y, 2.5).fill({ color: 0xfffadf, alpha });
};

const drawCausticJet = (
  graphics: Graphics,
  center: Point,
  direction: Point,
  color: number,
  alpha: number
): void => {
  silhouette(graphics, center, direction, [
    [0, -8],
    [18, 0],
    [0, 8],
  ])
    .fill({ color, alpha })
    .stroke({ color: 0x091715, width: 2, alpha });
  line(graphics, center, pointAt(center, direction, 10), 0xfffadf, 2, alpha);
  for (const side of [-5, 5]) {
    const tank = pointAt(center, direction, -3, side);
    graphics
      .circle(tank.x, tank.y, 5)
      .fill({ color: 0x0b1713, alpha })
      .stroke({ color, width: 2, alpha });
    graphics.circle(tank.x, tank.y, 2).fill({ color: 0xfffadf, alpha });
  }
};

const drawCarbonBurner = (
  graphics: Graphics,
  center: Point,
  direction: Point,
  color: number,
  alpha: number
): void => {
  silhouette(graphics, center, direction, [
    [4, -3],
    [14, -8],
    [14, 8],
    [4, 3],
  ])
    .fill({ color, alpha })
    .stroke({ color: 0x091715, width: 2, alpha });
  line(
    graphics,
    pointAt(center, direction, 14, -6),
    pointAt(center, direction, 14, 6),
    0xffd078,
    2,
    alpha
  );
  silhouette(graphics, center, direction, [
    [-10, -8],
    [7, -8],
    [7, 8],
    [-10, 8],
  ])
    .fill({ color: 0x17130d, alpha })
    .stroke({ color: 0xa9beb0, width: 2, alpha });
  for (const forward of [-6, -1, 4]) {
    line(
      graphics,
      pointAt(center, direction, forward + 1, -4),
      pointAt(center, direction, forward - 1, 4),
      color,
      3,
      alpha
    );
  }
};

const drawAcidPot = (
  graphics: Graphics,
  center: Point,
  origin: Point,
  direction: Point,
  color: number,
  alpha: number
): void => {
  graphics
    .ellipse(center.x, center.y, 13, 9)
    .fill({ color: 0x10170d, alpha })
    .stroke({ color, width: 2.5, alpha });
  graphics.ellipse(center.x, center.y - 6, 8, 3).stroke({ color: 0xc9d89a, width: 1.5, alpha });
  const elbow = pointAt(center, direction, 7, -7);
  line(graphics, pointAt(center, direction, 2, -4), elbow, color, 4, alpha);
  line(graphics, elbow, pointAt(origin, direction, 8), color, 4, alpha);
  graphics.circle(center.x, center.y + 1, 3).fill({ color, alpha: 0.55 * alpha });
};

const drawQuenchCoil = (
  graphics: Graphics,
  center: Point,
  direction: Point,
  color: number,
  alpha: number
): void => {
  const terminal = pointAt(center, direction, 9);
  graphics
    .circle(terminal.x, terminal.y, 5)
    .fill({ color, alpha })
    .stroke({ color: 0x091715, width: 2, alpha });
  for (const forward of [-6, 0, 6]) {
    const coil = silhouette(graphics, center, direction, [
      [forward, -11],
      [forward - 3, 0],
      [forward, 11],
      [forward - 5, 11],
      [forward - 8, 0],
      [forward - 5, -11],
    ]);
    coil.fill({ color, alpha }).stroke({ color: 0x091715, width: 1.5, alpha });
  }
};

const drawWashHead = (
  graphics: Graphics,
  center: Point,
  origin: Point,
  direction: Point,
  color: number,
  alpha: number
): void => {
  shell(graphics, center, color, false, alpha);
  line(graphics, pointAt(center, direction, 4), pointAt(origin, direction, 2), color, 4, alpha);
  const head = pointAt(origin, direction, 4);
  line(
    graphics,
    pointAt(head, direction, 0, -10),
    pointAt(head, direction, 0, 10),
    color,
    5,
    alpha
  );
  for (const side of [-7, -2.5, 2.5, 7]) {
    const nozzle = pointAt(head, direction, 3, side);
    graphics.circle(nozzle.x, nozzle.y, 1.8).fill({ color: 0xdccdf5, alpha });
  }
};

const drawCarbonylMarker = (
  graphics: Graphics,
  center: Point,
  direction: Point,
  color: number,
  alpha: number
): void => {
  for (const side of [-1, 1]) {
    const joint = pointAt(center, direction, 0, 10 * side);
    line(graphics, pointAt(center, direction, -9), joint, 0x789a90, 4, alpha);
    line(graphics, joint, pointAt(center, direction, 9, 10 * side), color, 3, alpha);
  }
  silhouette(graphics, center, direction, [
    [-9, 0],
    [0, -7],
    [13, 0],
    [0, 7],
  ])
    .fill({ color, alpha })
    .stroke({ color: 0x091715, width: 2, alpha });
  silhouette(graphics, center, direction, [
    [-4, 0],
    [0, -3],
    [8, 0],
    [0, 3],
  ]).fill({ color: 0xebffff, alpha });
};

export const drawTowerApparatus = (
  graphics: Graphics,
  chassisId: TowerChassisId,
  center: Point,
  origin: Point,
  direction: Point,
  color: number,
  selected: boolean,
  alpha: number
): void => {
  if (chassisId === "flash_chamber")
    drawFlashChamber(graphics, center, direction, color, selected, alpha);
  else if (chassisId === "caustic_jet") drawCausticJet(graphics, center, direction, color, alpha);
  else if (chassisId === "carbon_burner")
    drawCarbonBurner(graphics, center, direction, color, alpha);
  else if (chassisId === "acid_pot") drawAcidPot(graphics, center, origin, direction, color, alpha);
  else if (chassisId === "quench_coil") drawQuenchCoil(graphics, center, direction, color, alpha);
  else if (chassisId === "wash_head")
    drawWashHead(graphics, center, origin, direction, color, alpha);
  else drawCarbonylMarker(graphics, center, direction, color, alpha);
};

type AttackArtist = (
  graphics: Graphics,
  source: Point,
  target: Point,
  color: number,
  alpha: number
) => void;

const drawFlashAttack: AttackArtist = (graphics, source, target, color, alpha) => {
  line(graphics, source, target, color, 9, alpha * 0.24);
  line(graphics, source, target, color, 4, alpha);
  line(graphics, source, target, 0xfffadf, 1.6, alpha);
  graphics.circle(target.x, target.y, 8).stroke({ color, width: 2, alpha });
  graphics.circle(target.x, target.y, 4).fill({ color: 0xfffadf, alpha });
};

const drawCausticAttack: AttackArtist = (graphics, source, target, color, alpha) => {
  line(graphics, source, target, color, 2, alpha * 0.65);
  for (const progress of [0.35, 0.6, 0.85]) {
    const x = source.x + (target.x - source.x) * progress;
    const y = source.y + (target.y - source.y) * progress;
    graphics.circle(x, y, 2.5).fill({ color, alpha });
  }
};

const drawBurnerAttack: AttackArtist = (graphics, source, target, color, alpha) => {
  const dx = target.x - source.x;
  const dy = target.y - source.y;
  const length = Math.max(1, Math.hypot(dx, dy));
  const direction = { x: dx / length, y: dy / length };
  const width = Math.min(18, length * 0.28);
  silhouette(graphics, source, direction, [
    [0, 0],
    [length, -width],
    [length * 0.7, -width * 0.28],
    [length, 0],
    [length * 0.6, width * 0.36],
    [length * 0.95, width],
  ]).fill({ color, alpha: 0.55 * alpha });
  silhouette(graphics, source, direction, [
    [0, -2],
    [length * 0.76, -width * 0.47],
    [length * 0.54, 0],
    [length * 0.8, width * 0.54],
    [0, 2],
  ]).fill({ color: 0xffd078, alpha: 0.94 * alpha });
  line(graphics, source, pointAt(source, direction, length * 0.45), 0xfffadf, 3, alpha);
};

const drawAcidAttack = (
  graphics: Graphics,
  source: Point,
  target: Point,
  color: number,
  alpha: number,
  progress: number
): void => {
  const points: number[] = [];
  for (let index = 0; index <= 8; index += 1) {
    const t = index / 8;
    points.push(
      source.x + (target.x - source.x) * t,
      source.y + (target.y - source.y) * t - Math.sin(Math.PI * t) * 28
    );
  }
  graphics.poly(points, false).stroke({ color, width: 2, alpha: 0.65 * alpha });
  const shot = {
    x: source.x + (target.x - source.x) * progress,
    y: source.y + (target.y - source.y) * progress - Math.sin(Math.PI * progress) * 28,
  };
  graphics.circle(shot.x, shot.y, 5).fill({ color, alpha });
  graphics.ellipse(target.x, target.y + 3, 20, 8).fill({ color, alpha: 0.16 * alpha });
};

const drawQuenchAttack: AttackArtist = (graphics, source, target, color, alpha) => {
  line(graphics, source, target, color, 2, alpha * 0.5);
  graphics.circle(target.x, target.y, 22).stroke({ color, width: 3, alpha });
  for (let index = 0; index < 6; index += 1) {
    const angle = (index * Math.PI) / 3;
    line(
      graphics,
      { x: target.x + Math.cos(angle) * 8, y: target.y + Math.sin(angle) * 8 },
      { x: target.x + Math.cos(angle) * 20, y: target.y + Math.sin(angle) * 20 },
      color,
      1.5,
      alpha
    );
  }
};

const drawWashAttack: AttackArtist = (graphics, source, target, color, alpha) => {
  line(graphics, source, target, color, 6, alpha * 0.16);
  for (const offset of [-8, -3, 3, 8]) {
    graphics
      .circle(target.x + offset, target.y - Math.abs(offset) * 0.35, 2.5)
      .fill({ color, alpha });
  }
  graphics.ellipse(target.x, target.y + 4, 18, 6).stroke({ color, width: 2, alpha });
};

const drawMarkerAttack: AttackArtist = (graphics, source, target, color, alpha) => {
  line(graphics, source, target, color, 1.5, alpha);
  graphics.circle(target.x, target.y, 13).stroke({ color, width: 1.5, alpha });
  line(
    graphics,
    { x: target.x - 17, y: target.y },
    { x: target.x - 7, y: target.y },
    color,
    1.5,
    alpha
  );
  line(
    graphics,
    { x: target.x + 7, y: target.y },
    { x: target.x + 17, y: target.y },
    color,
    1.5,
    alpha
  );
};

export const drawTowerAttack = (
  graphics: Graphics,
  attack: TowerAttackEvent,
  chassisId: TowerChassisId,
  source: Point,
  target: Point,
  color: number,
  alpha: number,
  elapsed: number
): void => {
  const duration = Math.max(0.001, attack.expiresAt - attack.startedAt);
  const progress = Math.max(0, Math.min(1, (elapsed - attack.startedAt) / duration));
  if (chassisId === "flash_chamber") drawFlashAttack(graphics, source, target, color, alpha);
  else if (chassisId === "caustic_jet") drawCausticAttack(graphics, source, target, color, alpha);
  else if (chassisId === "carbon_burner") drawBurnerAttack(graphics, source, target, color, alpha);
  else if (chassisId === "acid_pot")
    drawAcidAttack(graphics, source, target, color, alpha, progress);
  else if (chassisId === "quench_coil") drawQuenchAttack(graphics, source, target, color, alpha);
  else if (chassisId === "wash_head") drawWashAttack(graphics, source, target, color, alpha);
  else drawMarkerAttack(graphics, source, target, color, alpha);
};
