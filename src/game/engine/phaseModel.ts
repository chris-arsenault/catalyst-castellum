import type { GameCommand, GamePhase, GameState } from "../types";

export type GameCommandType = GameCommand["type"];

export interface PhaseDefinition {
  stepMode: "live" | "static";
  allowedCommands: readonly GameCommandType[];
  legalTransitions: readonly GamePhase[];
}

export const PHASE_DEFINITIONS: Record<GamePhase, PhaseDefinition> = {
  level_briefing: {
    stepMode: "static",
    allowedCommands: ["begin_level"],
    legalTransitions: ["build"],
  },
  build: {
    stepMode: "static",
    allowedCommands: [
      "install_equipment",
      "toggle_equipment",
      "upgrade_equipment",
      "dismantle_equipment",
      "load_vessel_medium",
      "set_conduit",
      "build_connection",
      "dismantle_connection",
      "graft_module",
      "dismantle_module",
      "place_tower",
      "move_tower",
      "rotate_tower",
      "set_tower_targeting",
      "upgrade_tower",
      "dismantle_tower",
      "set_portal",
      "charge_gas_source",
      "charge_liquid_source",
      "start_assault",
    ],
    legalTransitions: ["assault"],
  },
  assault: {
    stepMode: "live",
    allowedCommands: [
      "install_equipment",
      "toggle_equipment",
      "upgrade_equipment",
      "dismantle_equipment",
      "load_vessel_medium",
      "set_conduit",
      "build_connection",
      "dismantle_connection",
      "charge_gas_source",
      "charge_liquid_source",
      "set_portal",
      "toggle_pause",
      "set_pause",
      "set_speed",
      "place_tower",
      "move_tower",
      "rotate_tower",
      "set_tower_targeting",
      "upgrade_tower",
      "dismantle_tower",
    ],
    legalTransitions: ["round_result", "level_complete", "victory", "defeat"],
  },
  round_result: {
    stepMode: "static",
    allowedCommands: ["continue_round", "retry_level"],
    legalTransitions: ["build"],
  },
  level_complete: {
    stepMode: "static",
    allowedCommands: [
      "graft_module",
      "dismantle_module",
      "edit_hull_cell",
      "edit_hull_cells",
      "connect_hull_rooms",
      "remove_hull_connection",
      "configure_hull_portal",
      "retry_level",
      "start_next_level",
    ],
    legalTransitions: ["travel", "build"],
  },
  travel: {
    stepMode: "static",
    allowedCommands: ["dock_at_site"],
    legalTransitions: [],
  },
  victory: {
    stepMode: "static",
    allowedCommands: [],
    legalTransitions: [],
  },
  defeat: {
    stepMode: "static",
    allowedCommands: ["retry_level"],
    legalTransitions: ["build"],
  },
};

export const phaseAllowsCommand = (phase: GamePhase, command: GameCommandType): boolean =>
  PHASE_DEFINITIONS[phase].allowedCommands.includes(command);

export const phaseIsStatic = (phase: GamePhase): boolean =>
  PHASE_DEFINITIONS[phase].stepMode === "static";

export const phaseCanTransition = (from: GamePhase, to: GamePhase): boolean =>
  PHASE_DEFINITIONS[from].legalTransitions.includes(to);

export const transitionPhase = (state: GameState, next: GamePhase): void => {
  if (!phaseCanTransition(state.phase, next)) {
    throw new Error(`Illegal phase transition: ${state.phase} -> ${next}`);
  }
  state.phase = next;
  state.encounter.phaseTime = 0;
};
