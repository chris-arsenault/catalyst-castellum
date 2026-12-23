import type {
  CombatDefinition,
  EncounterCommand,
  EncounterState,
  EncounterTower,
} from "../game/tactical";
import type { CommandDecision } from "../game/types";
import type { GameRuntime } from "../game/runtime";
import { worldPointToGridCell } from "../game/spatial";
import type {
  CommandRejectionCode,
  GridCell,
  GameState,
  TowerChassisId,
  TowerMountFace,
  TowerOrientation,
  TowerPlacement,
  WorldPoint,
} from "../game/types";
import { preferredOrientationForMount } from "./towerCopy";

interface SurfacePlanningRuntime<State> {
  definition: Pick<CombatDefinition, "towers">;
  evaluate: (state: State, command: EncounterCommand) => CommandDecision;
  encounterOf: (state: State) => EncounterState;
  resolvePlacement: (
    id: TowerChassisId,
    anchor: GridCell,
    face: TowerMountFace,
    orientation: TowerOrientation
  ) => TowerPlacement;
}

const SURFACE_SNAP_DISTANCE = 2.5;

export const towerMountWorldPoint = (
  placement: Pick<TowerPlacement, "anchor" | "mountFace">
): WorldPoint => {
  const { anchor, mountFace } = placement;
  if (mountFace === "floor") return { x: anchor.column + 0.5, elevation: anchor.elevation };
  if (mountFace === "ceiling") return { x: anchor.column + 0.5, elevation: anchor.elevation + 1 };
  if (mountFace === "left_wall") return { x: anchor.column, elevation: anchor.elevation + 0.5 };
  return { x: anchor.column + 1, elevation: anchor.elevation + 0.5 };
};

const roomSurfaceAnchors = (
  room: GameState["encounter"]["map"]["rooms"][string],
  mountFace: TowerMountFace
): GridCell[] => {
  if (mountFace === "left_wall" || mountFace === "right_wall") {
    const column =
      mountFace === "left_wall" ? room.bounds.column : room.bounds.column + room.bounds.width - 1;
    return Array.from({ length: room.bounds.height }, (_, offset) => ({
      column,
      elevation: room.bounds.elevation + offset,
    }));
  }
  if (mountFace === "ceiling") {
    const elevation = room.bounds.elevation + room.bounds.height - 1;
    return Array.from({ length: room.bounds.width }, (_, offset) => ({
      column: room.bounds.column + offset,
      elevation,
    }));
  }
  return [
    ...Array.from({ length: room.bounds.width }, (_, offset) => ({
      column: room.bounds.column + offset,
      elevation: room.bounds.elevation,
    })),
    ...room.platformCells,
  ];
};

type Mount = Pick<TowerPlacement, "anchor" | "mountFace">;

const surfaceMounts = (state: EncounterState, faces: readonly TowerMountFace[]): Mount[] =>
  faces.flatMap((mountFace) =>
    Object.values(state.map.rooms).flatMap((room) =>
      roomSurfaceAnchors(room, mountFace).map((anchor) => ({ anchor, mountFace }))
    )
  );

const pointsIntoMount = (mountFace: TowerMountFace, orientation: TowerOrientation): boolean => {
  if (mountFace === "left_wall") return orientation === "left";
  if (mountFace === "right_wall") return orientation === "right";
  if (mountFace === "floor") return orientation === "down";
  return orientation === "up";
};

const orientationForSurface = (
  chassisId: TowerChassisId,
  mountFace: TowerMountFace,
  orientation: TowerOrientation,
  runtime: Pick<SurfacePlanningRuntime<unknown>, "definition">
): TowerOrientation =>
  pointsIntoMount(mountFace, orientation)
    ? preferredOrientationForMount(runtime.definition.towers[chassisId]!.orientations, mountFace)
    : orientation;

const snapToMountSurface = (mounts: Mount[], point: WorldPoint): Mount | null => {
  let nearest: Mount | null = null;
  let best = SURFACE_SNAP_DISTANCE;
  for (const mount of mounts) {
    const surface = towerMountWorldPoint(mount);
    const distance = Math.hypot(surface.x - point.x, surface.elevation - point.elevation);
    if (distance < best || (!nearest && distance === best)) {
      nearest = mount;
      best = distance;
    }
  }
  return nearest;
};

export interface TowerPlacementPreview {
  chassisId: TowerChassisId;
  mountFace: TowerMountFace;
  orientation: TowerOrientation;
  anchor: ReturnType<typeof worldPointToGridCell>;
  placement: ReturnType<GameRuntime["queries"]["resolveTowerPlacement"]>;
  allowed: boolean;
  reason: CommandRejectionCode | null;
  cost: number;
  movingTowerId: string | null;
}

export const createSurfaceTowerPlanning = <State>(runtime: SurfacePlanningRuntime<State>) => {
  const mounts = (game: State, chassisId: TowerChassisId) =>
    surfaceMounts(runtime.encounterOf(game), runtime.definition.towers[chassisId]!.mountFaces);
  const evaluateMount = (
    game: State,
    { anchor, mountFace }: Mount,
    chassisId: TowerChassisId,
    orientation: TowerOrientation,
    movingTowerId: string | null
  ) => {
    const aim = orientationForSurface(chassisId, mountFace, orientation, runtime);
    const placement = { mountFace, orientation: aim, anchor };
    const command: EncounterCommand = movingTowerId
      ? { type: "move_tower", towerId: movingTowerId, ...placement }
      : { type: "place_tower", chassisId, ...placement };
    const decision = runtime.evaluate(game, command);
    return { decision, aim };
  };
  return Object.freeze({
    openMounts: (
      game: State,
      chassisId: TowerChassisId,
      orientation: TowerOrientation,
      movingTowerId: string | null = null
    ) => {
      const seen = new Set<string>();
      return mounts(game, chassisId).filter((mount) => {
        // At a shared boundary only the first face is reachable by pointer snapping.
        const point = towerMountWorldPoint(mount);
        const key = `${point.x}:${point.elevation}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return evaluateMount(game, mount, chassisId, orientation, movingTowerId).decision.allowed;
      });
    },
    planPlacement: (
      game: State,
      worldPoint: WorldPoint,
      chassisId: TowerChassisId,
      orientation: TowerOrientation,
      movingTowerId: string | null = null
    ): TowerPlacementPreview | null => {
      const snapped = snapToMountSurface(mounts(game, chassisId), worldPoint);
      if (!snapped) return null;
      const { decision, aim: resolvedOrientation } = evaluateMount(
        game,
        snapped,
        chassisId,
        orientation,
        movingTowerId
      );
      return {
        chassisId,
        mountFace: snapped.mountFace,
        orientation: resolvedOrientation,
        anchor: snapped.anchor,
        placement: runtime.resolvePlacement(
          chassisId,
          snapped.anchor,
          snapped.mountFace,
          resolvedOrientation
        ),
        allowed: decision.allowed,
        reason: decision.code,
        cost: decision.cost,
        movingTowerId,
      };
    },
  });
};

export const createTowerPlanning = (runtime: GameRuntime) =>
  createSurfaceTowerPlanning({
    definition: runtime.definition,
    evaluate: (game: GameState, command: EncounterCommand) => runtime.evaluate(game, command),
    encounterOf: (game: GameState) => game.encounter,
    resolvePlacement: runtime.queries.resolveTowerPlacement,
  });

export const previewWeapon = (
  game: EncounterState,
  preview: TowerPlacementPreview,
  towers: { definition: (id: TowerChassisId) => import("../game/types").TowerDefinition }
): EncounterTower => {
  const definition = towers.definition(preview.chassisId);
  const moved = preview.movingTowerId ? game.towers[preview.movingTowerId] : null;
  return moved
    ? { ...moved, placement: preview.placement }
    : {
        id: "tower:preview",
        chassisId: preview.chassisId,
        placement: preview.placement,
        provenance: "site",
        upgrades: [],
        targetPolicy: definition.targetPolicies[0] ?? "first",
        cooldown: 0,
        currentTargetIds: [],
        damageDealt: 0,
        kills: 0,
        shots: 0,
        totalMatterSpent: 0,
        downtimeReason: "no_target",
        telemetry: {
          engagedSeconds: 0,
          targetsServiced: 0,
          overkillDamage: 0,
          controlApplications: 0,
          downtime: { noTarget: 0, cooldown: 0, supply: 0 },
        },
      };
};
