export const COMMAND_MESSAGES = {
  "commands.rejection.already_complete": "This objective is complete.",
  "commands.rejection.already_installed": "This conduit is already built.",
  "commands.rejection.capacity": "Current capacity blocks this action.",
  "commands.rejection.empty_socket": "This socket is ready for equipment.",
  "commands.rejection.insufficient_matter": "This action requires {cost} Matter.",
  "commands.rejection.invalid_phase": "The current phase keeps this action locked.",
  "commands.rejection.not_installed": "Build this conduit to activate its controls.",
  "commands.rejection.occupied_socket": "Dismantle the installed equipment to reuse this socket.",
  "commands.rejection.unsupported_medium": "Choose a medium listed on this machine’s plate.",
  "commands.rejection.placement": "Choose a compatible mounting surface or equipment socket.",
  "commands.rejection.retained_inventory":
    "Drain the installed equipment's output ports before dismantling.",
  "commands.rejection.route_unavailable":
    "Keep the path to the Core and existing tower mounts clear.",
  "commands.rejection.unavailable": "The current operation keeps this option sealed.",
  "commands.rejection.unique_equipment": "The Castellum already carries this equipment.",
  "commands.rejection.fallback": "Command rejected.",
} as const;
