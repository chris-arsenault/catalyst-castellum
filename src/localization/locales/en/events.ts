export const EVENT_MESSAGES = {
  "events.common.vessel": "Castellum",
  "events.zone.upper": "upper",
  "events.zone.lower": "lower",
  "events.damage.tower_flash": "flash chamber",
  "events.damage.tower_caustic": "caustic jet",
  "events.damage.tower_burner": "carbon burner",
  "events.damage.tower_acid": "acid pot",
  "events.damage.tower_quench": "quench coil",
  "events.damage.tower_wash": "wash head",
  "events.damage.tower_marker": "carbonyl marker",
  "events.damage.tower_neutralization": "neutralization burst",
  "events.damage.fallback": "defense tower",
  "events.round.contained.title": "Wave stopped",
  "events.round.breached.title": "{breaches} {breachLabel} recorded",
  "events.round.breach.one": "breach",
  "events.round.breach.other": "breaches",
  "events.round.contained.detail":
    "The crew stopped {killed} intruders and banked {matterHarvested} Matter. Supplies stay where you left them.",
  "events.round.breached.detail":
    "The Core lost {coreDamage}% integrity. Check the breach and adjust your defense before the next wave.",
  "events.enemy.neutralized.title": "{enemy} neutralized — {source}",
  "events.enemy.neutralized.detail":
    "{damage} total damage. {source} landed the final hit with {channel}.{lifetime} +{matterYield} Matter pending.",
  "events.enemy.molted.title": "{enemy} carapace shed",
  "events.enemy.molted.detail": "Exposed form accelerates with {health} health remaining.",
  "events.enemy.lifetime": " Most damage from {source}.",
  "events.flash.title": "OX-1 atmospheric reaction",
  "events.flash.detail":
    "{extent} mol-eq reacted, adding a {pressure} kPa transient impulse, {heat} °C, and steam to the room.",
  "events.scenario_started.title": "{kicker} · {level}",
  "events.planning.title": "{level} · Ready to build",
  "events.equipment.installed.title": "{equipment} installed in {room}",
  "events.equipment.installed.detail":
    "{cost} Matter spent. Check the {equipment} gauges as room conditions change.",
  "events.equipment.upgraded.title": "{equipment} upgraded to Grade {grade}",
  "events.equipment.upgraded.detail":
    "The crew fitted the upgrade in {room}. Local conditions still affect output.",
  "events.source.gas.title": "{formula} reserve refilled",
  "events.source.gas.detail":
    "The works spent {cost} Matter to stock {amount} mol-eq of {formula}.",
  "events.source.liquid.title": "{formula} reserve refilled",
  "events.source.liquid.detail":
    "The works spent {cost} Matter to stock {amount} mol-eq of {formula}.",
  "events.separator.title": "Electrolyzer separator cross-leak",
  "events.separator.detail":
    "Unequal outlet backpressure has contaminated an isolated product header. Balance or stop cell current before routing the mixture.",
  "events.equipmentOperation.title": "{equipment} producing",
  "events.vesselMedium.title": "{equipment} charged with {medium}",
  "events.vesselMedium.detail": "Duty selected in {room}.",
  "events.equipmentOperation.detail":
    "{room} is converting available feedstock and routing each product through the installed cell.",
  "events.hcl.title": "R-02 HCl production established",
  "events.hcl.detail":
    "Heat and agitation are recombining balanced H₂ and Cl₂. Connected ducts draw from the resulting R-02 atmosphere.",
  "events.chlorine.title": "R-06 chlorine evolution established",
  "events.chlorine.detail":
    "Absorbed HCl has cleared residual NaOH and is now acidifying NaOCl into delayed Cl₂ gas.",
  "events.flash_cycle.title": "OX-1 flash cycle established in {room}",
  "events.flash_cycle.detail":
    "Accumulated H₂ and O₂ autoignited in the {zone} layer into a pressure shock, persistent heat, and steam. Continued feeds recharge the next flash.",
  "events.breach.title": "Core breach",
  "events.breach.detail": "{enemy} dealt {damage} damage to the Core.",
  "events.campaign.title": "Water restored",
  "events.campaign.detail":
    "All {levels} towns have water. The Core holds at {integrity}% integrity.",
  "events.assault.title": "Wave {round} · Pumps running",
  "events.assault.detail":
    "Watch the approaches. Check each tower’s aim as the pack comes through.",
  "events.round_advanced.title": "Wave {round} · {title}",
  "events.round_advanced.detail": "{detail} Check the forecast before you start the pumps.",
  "events.round_advanced.fallback.title": "Next wave",
  "events.round_advanced.fallback.detail": "Review the approaches.",
  "events.travel_started.title": "Castellum on the road",
  "events.travel_started.detail":
    "The crew uncouples the town pipes and packs the tools for the next stop.",
  "events.defeat.title": "Core lost",
  "events.defeat.detail":
    "The Core failed at {level} during wave {round}. Retry from the checkpoint to revise your defense.",
  "events.fallback.title": "Works notice",
  "events.fallback.detail": "Works log entry {code}.",
} as const;
