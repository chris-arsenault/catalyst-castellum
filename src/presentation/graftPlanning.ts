import { departure } from "../game/queries";
import {
  CALIBRATION_PERCENT,
  DOCK_REPAIR,
  SALVAGE_POINTS,
  hasGraftService,
} from "../game/world/graftServices";
import type { Translator } from "../localization/translator";
import type { GraftPreview, GraftPreviewOption } from "../application/storeTypes";
import type { EnemyPathStep, FacilityPortalState, GameState, RoomId } from "../game/types";
import { evaluateCommand, findEnemyPathOnMap } from "../game/simulation";
import type { WorldMap } from "../game/world/map";
import { DEFAULT_GAME_DEFINITION as PACK } from "./defaultGame";

/**
 * The graft proposal a graft slot opens; preview and execution share one plan.
 * Nothing is grafted here — Build dispatches `graft_module`, which re-derives the same
 * deterministic placement from the same frozen map.
 */
const graftOption = (
  game: GameState,
  hostRoomId: RoomId,
  graftSlotId: string,
  moduleId: string
): GraftPreviewOption => {
  const template = PACK.modules[moduleId]!;
  const decision = evaluateCommand(game, {
    type: "graft_module",
    hostRoomId,
    graftSlotId,
    moduleId,
  });
  return {
    moduleId,
    label: template.codePrefix,
    footprint: template.footprint,
    equipmentSlots: template.socketCount,
    cost: template.graftCost,
    buildable: decision.allowed,
    reason: decision.allowed ? null : (decision.code ?? null),
  };
};

const serviceAmounts = {
  repair: DOCK_REPAIR,
  calibration: CALIBRATION_PERCENT,
  salvage: SALVAGE_POINTS,
};

export const graftServiceCopy = (
  game: GameState,
  option: GraftPreviewOption,
  translator: Translator
) => {
  const { service } = PACK.modules[option.moduleId]!;
  const detail = hasGraftService(game.encounter.map, service)
    ? translator.text("ui.graft.service.active")
    : translator.text(`ui.graft.service.${service}`, { amount: serviceAmounts[service] });
  if (!option.buildable) return { detail, projected: null };
  const launch = departure(game, PACK, { service, cost: option.cost });
  return {
    detail,
    projected: translator.text("ui.graft.departure", {
      matter: launch.matter,
      core: launch.coreIntegrity,
    }),
  };
};

export const departureCopy = (game: GameState, translator: Translator) => {
  const { matter, coreIntegrity, recovered, reserve } = departure(game, PACK);
  const summary = translator.text("ui.graft.summary", { recovered, matter, core: coreIntegrity });
  return reserve > 0
    ? [summary, translator.text("ui.graft.reserve", { reserve })].join(" ")
    : summary;
};

export const planGraftPreview = (
  game: GameState,
  hostRoomId: RoomId,
  graftSlotId: string
): GraftPreview => ({
  hostRoomId,
  graftSlotId,
  options: Object.keys(PACK.modules).map((moduleId) =>
    graftOption(game, hostRoomId, graftSlotId, moduleId)
  ),
});

/** Every graft slot on a hull room, with whether a graft already occupies it. */
export interface GraftSlotRef {
  hostRoomId: RoomId;
  graftSlotId: string;
  hostCode: string;
  occupiedByRoomId: RoomId | null;
}

export const hullGraftSlots = (game: GameState): GraftSlotRef[] => {
  const refs: GraftSlotRef[] = [];
  for (const room of Object.values(game.encounter.map.rooms)) {
    if (room.provenance !== "hull") continue;
    for (const graftSlot of room.graftSlots) {
      const jointId = `joint:${room.id}:${graftSlot.id}`;
      const joint = game.encounter.map.connections[jointId];
      const occupied = joint?.rooms.find((roomId) => roomId !== room.id) ?? null;
      refs.push({
        hostRoomId: room.id,
        graftSlotId: graftSlot.id,
        hostCode: room.code,
        occupiedByRoomId: occupied,
      });
    }
  }
  return refs;
};

export const hullEnemyRoute = (
  map: WorldMap,
  portalStates: Readonly<Record<string, FacilityPortalState>>
): EnemyPathStep[] => findEnemyPathOnMap({ flying: false, portalStates }, map);
