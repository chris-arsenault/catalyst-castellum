import type { WorldMap } from "./map";

export const GRAFT_SERVICES = ["salvage", "calibration", "repair"] as const;
export type GraftService = (typeof GRAFT_SERVICES)[number];

export const SALVAGE_POINTS = 10;
export const CALIBRATION_PERCENT = 25;
export const DOCK_REPAIR = 12;

export const hasGraftService = (map: WorldMap, service: GraftService): boolean =>
  Object.values(map.rooms).some((room) => room.graftService === service);
