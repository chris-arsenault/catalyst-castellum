import { previewWeapon } from "../../presentation/towerPlanning";
import { useCallback, useMemo } from "react";
import type { FederatedPointerEvent, Graphics } from "pixi.js";
import { useEncounterControls } from "../../application/encounterSurface";
import { gridPathToWorldPath } from "../../game/spatial";
import type { Point, TowerInstanceId } from "../../game/types";
import type { EncounterState, EncounterTower } from "../../game/encounter/types";
import { towerMountWorldPoint, type TowerPlacementPreview } from "../../presentation/towerPlanning";
import { colorNumber, mapViewFor } from "./mapGeometry";
import { drawTowerAttack } from "./towerGraphics";
import { drawTower, drawTowerBody, drawTowerCoverage } from "./towerDrawing";

const drawArrows = (graphics: Graphics, points: Point[], alpha: number) => {
  for (let index = 2; index < points.length; index += 5) {
    const { x, y } = points[index]!;
    const prev = points[index - 1]!;
    const dx = Math.sign(x - prev.x);
    const dy = Math.sign(y - prev.y);
    graphics
      .poly([
        x - 7 * dx - 8 * dy,
        y - 7 * dy + 8 * dx,
        x + 7 * dx,
        y + 7 * dy,
        x - 7 * dx + 8 * dy,
        y - 7 * dy - 8 * dx,
        x - 4 * dx,
        y - 4 * dy,
      ])
      .fill({ color: 0xfff1ac, alpha })
      .stroke({ color: 0x281e13, width: 1.8, alpha, join: "round" });
  }
};

const traceLane = (graphics: Graphics, points: Point[], flying: boolean) => {
  const first = points[0]!;
  graphics.moveTo(first.x, first.y);
  for (let i = 1; i < points.length; i++) {
    const point = points[i]!;
    if (flying && i % 2 === 0) graphics.moveTo(point.x, point.y);
    else graphics.lineTo(point.x, point.y);
  }
  return graphics;
};

const RouteLayer = () => {
  const { encounter, focusedRouteId, presentation } = useEncounterControls();
  const { map, phase } = encounter;
  const paths = presentation.towers.wavePaths(encounter);
  const draw = useCallback(
    (graphics: Graphics) => {
      graphics.clear();
      const view = mapViewFor(map);
      const color = focusedRouteId ? 0xffdf62 : 0xff803c;
      const alpha = phase === "assault" ? 0.63 : 1;
      for (const { routeId, cells, layer } of paths) {
        if (focusedRouteId && routeId !== focusedRouteId) continue;
        const points = view.worldPathToMap(gridPathToWorldPath(cells));
        const first = points[0];
        if (!first) continue;
        traceLane(graphics, points, layer === "flying").stroke({
          color: 0x251b15,
          width: 9,
          alpha,
          join: "round",
        });
        traceLane(graphics, points, layer === "flying").stroke({
          color,
          width: 4.5,
          alpha,
          join: "round",
        });
        graphics.circle(first.x, first.y, 9).fill({ color: 0x26160c }).stroke({ color, width: 3 });
        drawArrows(graphics, points, alpha);
      }
    },
    [map, phase, paths, focusedRouteId]
  );
  return <pixiGraphics draw={draw} eventMode="none" />;
};

const OpenMounts = () => {
  const { encounter, selection, interaction, presentation } = useEncounterControls();
  const movingId = interaction.kind === "move" ? interaction.towerId : null;
  const mounts = useMemo(
    () =>
      selection && !encounter.result
        ? presentation.towerPlanning.openMounts(
            encounter,
            selection.chassisId,
            selection.orientation,
            movingId
          )
        : [],
    [selection, encounter, movingId, presentation.towerPlanning]
  );
  const draw = useCallback(
    (graphics: Graphics) => {
      graphics.clear();
      const view = mapViewFor(encounter.map);
      for (const mount of mounts) {
        const point = view.worldToMapPoint(towerMountWorldPoint(mount));
        const vertical = mount.mountFace === "left_wall" || mount.mountFace === "right_wall";
        const length = view.pixelsPerUnit * 0.68;
        const width = vertical ? 5 : length;
        const height = vertical ? length : 5;
        graphics
          .roundRect(point.x - width / 2, point.y - height / 2, width, height, 2)
          .fill({ color: 0x7ff6af, alpha: 0.88 })
          .stroke({ color: 0x09281c, width: 1 });
      }
    },
    [encounter.map, mounts]
  );
  return <pixiGraphics draw={draw} eventMode="none" />;
};

const TowerNode = ({
  game,
  tower,
  selected,
  onSelect,
}: {
  game: EncounterState;
  tower: EncounterTower;
  selected: boolean;
  onSelect: (towerId: TowerInstanceId) => void;
}) => {
  const {
    presentation: { towers },
    focusedRouteId,
    selection,
  } = useEncounterControls();
  const draw = useCallback(
    (graphics: Graphics) => {
      const device = towers.device(tower.chassisId);
      if (!device || device.kind === "weapon")
        drawTower(graphics, game, tower, selected, towers, focusedRouteId);
      else {
        graphics.clear();
        drawTowerBody(graphics, game, tower, selected, towers);
      }
    },
    [game, selected, tower, towers, focusedRouteId]
  );
  return (
    <pixiGraphics
      draw={draw}
      eventMode={selection ? "none" : "static"}
      cursor="pointer"
      onPointerTap={(event: FederatedPointerEvent) => {
        event.stopPropagation();
        onSelect(tower.id);
      }}
    />
  );
};

const PlacementPreview = ({
  game,
  preview,
}: {
  game: EncounterState;
  preview: TowerPlacementPreview;
}) => {
  const {
    presentation: { towers },
    focusedRouteId,
  } = useEncounterControls();
  const draw = useCallback(
    (graphics: Graphics) => {
      graphics.clear();
      const view = mapViewFor(game.map);
      const definition = towers.definition(preview.chassisId);
      const color = preview.allowed ? colorNumber(definition.color) : 0xe05b4e;
      const previewTower = previewWeapon(game, preview, towers);
      const device = towers.device(preview.chassisId);
      if (!device || device.kind === "weapon") {
        if (preview.allowed)
          drawTowerCoverage(graphics, game, previewTower, color, towers, focusedRouteId);
      } else {
        const origin = view.worldToMapPoint(preview.placement.firingOrigin);
        graphics
          .circle(origin.x, origin.y, device.radius * view.pixelsPerUnit)
          .stroke({ color, width: 2, alpha: 0.5 });
      }
      for (const cell of preview.placement.occupiedCells) {
        const rect = view.gridCellMapRect(cell);
        graphics
          .rect(rect.left + 2, rect.top + 2, rect.width - 4, rect.height - 4)
          .fill({ color, alpha: 0.25 })
          .stroke({ color, width: 2, alpha: 0.9 });
      }
      for (const cell of preview.placement.supportCells) {
        const rect = view.gridCellMapRect(cell);
        graphics
          .rect(rect.left + 6, rect.top + 6, rect.width - 12, rect.height - 12)
          .stroke({ color, width: 1, alpha: 0.55 });
      }
      drawTowerBody(graphics, game, previewTower, false, towers, 0.78);
    },
    [game, preview, towers, focusedRouteId]
  );
  return <pixiGraphics draw={draw} eventMode="none" />;
};

const AttackLayer = ({ game }: { game: EncounterState }) => {
  const { towers } = useEncounterControls().presentation;
  const draw = useCallback(
    (graphics: Graphics) => {
      graphics.clear();
      const view = mapViewFor(game.map);
      for (const attack of game.towerAttacks) {
        const remaining = Math.max(0, attack.expiresAt - game.elapsed);
        const alpha = Math.min(1, remaining * 8);
        const source = view.worldToMapPoint(attack.source);
        const target = view.worldToMapPoint(attack.target);
        const chassisId = attack.sourceChassisId ?? game.towers[attack.towerId]?.chassisId;
        if (!chassisId) continue;
        const color = colorNumber(attack.sourceColor ?? towers.definition(chassisId).color);
        if (attack.sourceColor && (attack.strategy === "projectile" || attack.strategy === "lob")) {
          graphics.circle(target.x, target.y, 6).stroke({ color, width: 2, alpha });
          continue;
        }
        drawTowerAttack(graphics, attack, chassisId, source, target, color, alpha, game.elapsed);
      }
    },
    [game, towers]
  );
  return <pixiGraphics draw={draw} eventMode="none" />;
};

const FIELD_COLORS = {
  visibility: 0xd7be55,
  cadence: 0x58c9d8,
  movement: 0x83c7bc,
  damage: 0xe96b4f,
  reveal: 0xb8a3ef,
} as const;

const EnvironmentalFieldLayer = ({ game }: { game: EncounterState }) => {
  const draw = useCallback(
    (graphics: Graphics) => {
      graphics.clear();
      const view = mapViewFor(game.map);
      for (const field of game.environmentalFields) {
        const room = game.map.rooms[field.roomId];
        if (!room) continue;
        const lowerHalf = Math.max(1, Math.floor(room.bounds.height / 2));
        let elevation = room.bounds.elevation;
        let height = lowerHalf;
        if (field.zone === "upper") {
          elevation += lowerHalf;
          height = room.bounds.height - lowerHalf;
        } else if (field.zone === "both") {
          height = room.bounds.height;
        }
        const first = view.gridCellMapRect({ column: room.bounds.column, elevation });
        const last = view.gridCellMapRect({
          column: room.bounds.column + room.bounds.width - 1,
          elevation: elevation + Math.max(0, height - 1),
        });
        const color = FIELD_COLORS[field.effect];
        graphics
          .rect(
            first.left,
            last.top,
            last.left + last.width - first.left,
            first.top + first.height - last.top
          )
          .fill({ color, alpha: 0.035 + field.intensity * 0.16 })
          .stroke({ color, width: 1.5, alpha: 0.2 + field.intensity * 0.55 });
      }
    },
    [game]
  );
  return <pixiGraphics draw={draw} eventMode="none" />;
};

export const EncounterTowerLayer = ({
  game,
  placementPreview,
  selectedTowerId,
  onSelectTower,
}: {
  game: EncounterState;
  placementPreview: TowerPlacementPreview | null;
  selectedTowerId: TowerInstanceId | null;
  onSelectTower: (towerId: TowerInstanceId) => void;
}) => {
  return (
    <>
      <RouteLayer />
      <OpenMounts />
      <EnvironmentalFieldLayer game={game} />
      {Object.values(game.towers).map((tower) => (
        <TowerNode
          key={tower.id}
          game={game}
          tower={tower}
          selected={!placementPreview && tower.id === selectedTowerId}
          onSelect={onSelectTower}
        />
      ))}
      {placementPreview && <PlacementPreview game={game} preview={placementPreview} />}
      <AttackLayer game={game} />
    </>
  );
};
