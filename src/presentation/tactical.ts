import { catalystPlan } from "./catalystPlanning";
import { cellKey, gridCellToWorldPoint } from "../game/spatial";
import type { GridCell } from "../game/types";
import {
  createEncounterRuntime,
  effectiveTowerStats,
  resolveTowerPlacement,
  towerCoversPoint,
  routePathForEnemy,
  type EncounterContext,
  type EncounterState,
  type EncounterTower,
} from "../game/tactical";
import type { TowerChassisId, TowerMountFace } from "../game/types";
import { createTranslator, type Translator } from "../localization/translator";
import { createLocaleFormatters } from "../localization/formatters";
import type { LocaleBundle } from "../localization/types";
import { createCommandCopy } from "./commandCopy";
import { preferredOrientationForMount, chassisKey, chassisProcessKey, roleKey } from "./towerCopy";
import { createSurfaceTowerPlanning } from "./towerPlanning";

interface WavePath {
  routeId: string;
  layer: "ground" | "flying";
  cells: GridCell[];
}

// Navigation depends on the map, ingress, movement layer and portal configuration.
// Reuse it across ticks, including when a new presentation is bound to a cloned state.
const pathCache = new WeakMap<
  EncounterState["map"],
  { portals: string; paths: Map<string, WavePath> }
>();
export const wavePaths = (state: EncounterState, context: EncounterContext) => {
  const portals = JSON.stringify(
    Object.entries(state.portalStates).map(([id, p]) => [id, p.open, p.sealed])
  );
  let cache = pathCache.get(state.map);
  if (cache?.portals !== portals) {
    cache = { portals, paths: new Map() };
    pathCache.set(state.map, cache);
  }
  const paths = new Set<WavePath>();
  for (const spawn of context.definition.wave) {
    const layer = context.combat.enemies[spawn.type]?.flying ? "flying" : "ground";
    const key = `${spawn.routeId}:${layer}`;
    let path = cache.paths.get(key);
    if (!path) {
      const steps = routePathForEnemy(spawn, state.map, state.portalStates, context.combat);
      path = { routeId: spawn.routeId, layer, cells: steps.map((step) => step.cell) };
      cache.paths.set(key, path);
    }
    paths.add(path);
  }
  return [...paths];
};

const describeTower = (id: TowerChassisId, context: EncounterContext, translator: Translator) => {
  if (context.combat.mechanics.kind !== "catalyst") return translator.text(chassisProcessKey(id));
  const device = context.combat.mechanics.devices[id];
  if (!device) return translator.text(chassisProcessKey(id));
  if (device.kind === "field")
    return translator.text("catalyst.fieldRule", { radius: device.radius });
  if (device.kind === "discharge")
    return translator.text("catalyst.dischargeRule", {
      seed: device.seedThreshold,
      link: device.secondaryThreshold,
      cap: device.targetCap,
    });
  if (device.chargePerHit > 0)
    return translator.text("catalyst.inductionRule", { amount: device.chargePerHit });
  return translator.text(
    context.combat.towers[id]?.attack.strategy === "cone"
      ? "catalyst.coneRule"
      : "catalyst.weaponRule"
  );
};

const createTacticalTowers = (context: EncounterContext, translator: Translator) => {
  const definition = (id: TowerChassisId) => {
    const tower = context.combat.towers[id];
    if (!tower) throw new Error(`Unknown tactical tower ${id}`);
    return tower;
  };
  const defaultOrientationForMount = (id: TowerChassisId, face: TowerMountFace) =>
    preferredOrientationForMount(definition(id).orientations, face);
  return {
    definition,
    device: (id: TowerChassisId) =>
      context.combat.mechanics.kind === "catalyst"
        ? (context.combat.mechanics.devices[id] ?? null)
        : null,
    name: (id: TowerChassisId) => {
      if (context.combat.mechanics.kind !== "catalyst") return translator.text(chassisKey(id));
      const device = context.combat.mechanics.devices[id];
      if (device?.kind === "field") return translator.text("catalyst.field");
      if (device?.kind === "discharge") return translator.text("catalyst.discharge");
      if (device?.kind === "weapon" && device.chargePerHit > 0)
        return translator.text("catalyst.induction");
      return translator.text(
        definition(id).attack.strategy === "cone" ? "catalyst.cone" : "catalyst.precision"
      );
    },
    description: (id: TowerChassisId) => describeTower(id, context, translator),
    role: (id: TowerChassisId) => translator.text(roleKey(definition(id).role)),
    stats: (tower: EncounterTower, state?: EncounterState) =>
      effectiveTowerStats(tower, context.combat, state),
    wavePaths: (state: EncounterState) => wavePaths(state, context),
    catalystPlan: (state: EncounterState, tower: EncounterTower, focusedRouteId: string | null) =>
      catalystPlan(
        state,
        tower,
        wavePaths(state, context).filter(
          (path) => !focusedRouteId || path.routeId === focusedRouteId
        ),
        context,
        translator
      ),
    coveredCells: (state: EncounterState, tower: EncounterTower, focusedRouteId: string | null) => {
      const cells = new Map<string, GridCell>();
      for (const { cells: path, layer, routeId } of wavePaths(state, context)) {
        if (focusedRouteId && routeId !== focusedRouteId) continue;
        for (const cell of path)
          if (towerCoversPoint(state, tower, gridCellToWorldPoint(cell), layer, context.combat))
            cells.set(cellKey(cell), cell);
      }
      return [...cells.values()];
    },
    defaultOrientationForMount,
    defaultPlacement: (id: TowerChassisId) => {
      const mountFace = definition(id).mountFaces[0]!;
      return { chassisId: id, mountFace, orientation: defaultOrientationForMount(id, mountFace) };
    },
    packetDamage: (id: TowerChassisId) =>
      definition(id).attack.packets.reduce(
        (sum, packet) =>
          sum + Object.values(packet.channels).reduce((total, amount) => total + amount, 0),
        0
      ),
  };
};

export const createTacticalPresentation = (context: EncounterContext, locale: LocaleBundle) => {
  const translator = createTranslator(locale);
  const runtime = createEncounterRuntime(context);
  return {
    context,
    towers: createTacticalTowers(context, translator),
    translator,
    formatters: createLocaleFormatters(locale.locale),
    commandCopy: createCommandCopy(translator),
    evaluate: runtime.evaluate,
    towerPlanning: createSurfaceTowerPlanning({
      definition: { towers: context.combat.towers },
      evaluate: runtime.evaluate,
      encounterOf: (state: EncounterState) => state,
      resolvePlacement: (id, anchor, face, orientation) =>
        resolveTowerPlacement(id, anchor, face, orientation, context.combat),
    }),
    enemyDefinition: (id: EncounterState["enemies"][number]["type"]) => {
      const enemy = context.combat.enemies[id];
      if (!enemy) throw new Error(`Unknown tactical enemy ${id}`);
      return enemy;
    },
  };
};

export type TacticalPresentation = ReturnType<typeof createTacticalPresentation>;
