import type { EncounterState } from "../game/tactical";
import { getMusicDirector } from "./director";

const consumed = (state: EncounterState) => state.catalyst?.accounting.consumed ?? 0;

const effectFor = (before: EncounterState, now: EncounterState) => {
  if (
    now.nextTowerSequence > before.nextTowerSequence ||
    (now.events[0]?.code === "tower_upgraded" && now.nextEventId > before.nextEventId)
  )
    return "mount";
  if (now.phase === "complete" && before.phase === "assault") return "clear";
  if (now.stats.breached > before.stats.breached) return "breach";
  if (consumed(now) > consumed(before)) return "arc";
  if (now.stats.damageDealt > before.stats.damageDealt) return "strike";
  return null;
};

/** Coalesce simultaneous fire, giving a breach or a discharge priority over individual hits. */
export const createEncounterEffects = () => {
  let previous: EncounterState | null = null;
  let nextStrike = 0;
  return (now: EncounterState | null) => {
    const before = previous;
    previous = now;
    if (!now || before?.definition.id !== now.definition.id || now.tick < before.tick) {
      nextStrike = 0;
      return;
    }
    const effect = effectFor(before, now);
    if (!effect || (effect === "strike" && performance.now() < nextStrike)) return;
    nextStrike = performance.now() + 170;
    getMusicDirector().playSfx(effect);
  };
};
