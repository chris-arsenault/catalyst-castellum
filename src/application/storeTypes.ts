import type { ProcessLineKind } from "../game/world/map";
import type { StoreApi } from "zustand";
import type {
  CommandRejectionCode,
  ConnectionId,
  EquipmentSocketId,
  GameCommand,
  GameState,
  GridCell,
  LevelId,
  RoomId,
  TowerChassisId,
  TowerInstanceId,
  TowerMountFace,
  TowerOrientation,
} from "../game/types";
import type { SaveSlotCatalog, SaveSlotId, TutorialSession } from "./saveSlots";
import type { GameRuntime } from "../game/runtime";
import type { GamePresentation } from "../presentation/services";
import type { GuideEvidence } from "../tutorial/guideModel";

export interface ApplicationLifecycleSlice {
  initialized: boolean;
  activeSlotId: SaveSlotId | null;
  saveSlots: SaveSlotCatalog;
  initialize: () => void;
  selectSaveSlot: (slotId: SaveSlotId) => void;
  startNewGame: (slotId: SaveSlotId, guidanceEnabled?: boolean) => void;
  startNewGameAtLevel: (slotId: SaveSlotId, levelId: LevelId, guidanceEnabled?: boolean) => void;
  deleteSaveSlot: (slotId: SaveSlotId) => void;
  returnToMainMenu: () => void;
  reset: () => void;
}

export interface GameSessionSlice {
  game: GameState;
  paused: boolean;
  speed: 1 | 2;
  simulationRemainder: number;
  dispatch: (command: GameCommand) => boolean;
  tick: (dt: number) => void;
}

export type ManualSection = "operations" | "build" | "encyclopedia" | "threats";

export interface EquipmentBuildTarget {
  roomId: RoomId;
  socketId: EquipmentSocketId;
}

/** A drag's routed proposal: nothing is built until the player confirms an option. */
export interface PipePreviewOption {
  kind: ProcessLineKind;
  connectionId: ConnectionId;
  route: readonly GridCell[];
  cost: number;
  buildable: boolean;
  reason: CommandRejectionCode | null;
}

export interface PipePreview {
  fromRoomId: RoomId;
  toRoomId: RoomId;
  /** Screen point (relative to the map canvas) the confirm popup anchors to. */
  anchor: { x: number; y: number };
  options: PipePreviewOption[];
  /** The option whose exact routed appearance is currently drawn on the map. */
  selectedKind: ProcessLineKind;
}

/** A candidate module for a chosen graft slot; nothing grafts until confirmed. */
export interface GraftPreviewOption {
  moduleId: string;
  label: string;
  footprint: { width: number; height: number };
  equipmentSlots: number;
  cost: number;
  buildable: boolean;
  reason: CommandRejectionCode | null;
}

export interface GraftPreview {
  hostRoomId: RoomId;
  graftSlotId: string;
  options: GraftPreviewOption[];
}

export type RoomEffectTone = "increase" | "decrease" | "steady";

/** Temporary map feedback for the target-room effect of the conduit action under inspection. */
export interface RoomEffectPreview {
  connectionId: ConnectionId;
  rooms: Partial<Record<RoomId, RoomEffectTone>>;
}

export interface TowerBuildSelection {
  chassisId: TowerChassisId;
  mountFace: TowerMountFace;
  orientation: TowerOrientation;
}

export interface UiSlice {
  selectedRoomId: RoomId;
  acknowledgedStageIntroIds: string[];
  showHelp: boolean;
  manualSection: ManualSection;
  equipmentBuildTarget: EquipmentBuildTarget | null;
  notice: string | null;
  dismissedGuideIds: string[];
  guidanceEnabled: boolean;
  tutorialSessionRevision: number;
  guideEvidence: GuideEvidence;
  pipeMode: boolean;
  pipePreview: PipePreview | null;
  graftMode: boolean;
  graftPreview: GraftPreview | null;
  roomEffectPreview: RoomEffectPreview | null;
  towerBuildSelection: TowerBuildSelection | null;
  focusedRouteId: string | null;
  focusRoute: (routeId: string | null) => void;
  selectedTowerId: TowerInstanceId | null;
  movingTowerId: TowerInstanceId | null;
  acknowledgeStageIntro: (guideId: string) => void;
  selectRoom: (roomId: RoomId) => void;
  setPipeMode: (pipeMode: boolean) => void;
  setPipePreview: (preview: PipePreview | null) => void;
  setGraftMode: (graftMode: boolean) => void;
  setGraftPreview: (preview: GraftPreview | null) => void;
  setRoomEffectPreview: (preview: RoomEffectPreview | null) => void;
  setTowerBuildSelection: (selection: TowerBuildSelection | null) => void;
  selectTower: (towerId: TowerInstanceId | null) => void;
  setMovingTower: (towerId: TowerInstanceId | null) => void;
  showNotice: (notice: string) => void;
  setShowHelp: (show: boolean) => void;
  openManual: (section?: ManualSection) => void;
  openEquipmentBuild: (roomId: RoomId, socketId: EquipmentSocketId) => void;
  setManualSection: (section: ManualSection) => void;
  closeManual: () => void;
  dismissTutorialGuide: () => void;
  restartTutorialGuide: () => void;
  clearNotice: () => void;
}

export type GameStore = ApplicationLifecycleSlice & GameSessionSlice & UiSlice;

export interface GameStoreDependencies {
  runtime: GameRuntime;
  presentation: GamePresentation;
  loadSlots: () => SaveSlotCatalog;
  clearSlot: (slotId: SaveSlotId) => void;
  scheduleSave: (slotId: SaveSlotId, game: GameState, session: TutorialSession) => void;
  cancelSave: (slotId: SaveSlotId) => void;
  flushSave: () => void;
}

export type StoreSet = StoreApi<GameStore>["setState"];
export type StoreGet = StoreApi<GameStore>["getState"];
