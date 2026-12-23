import { useEffect, useMemo } from "react";
import { createEncounterEffects, attachMusicCueInputs, type MusicCueInputs } from "../audio";
import type { ExerciseState } from "../game/exercise";

const cueSource = () => {
  let current: MusicCueInputs = {
    inSession: false,
    phase: null,
    assaultTheme: "harker",
    coreIntegrityFraction: 1,
  };
  const listeners = new Set<(inputs: MusicCueInputs) => void>();
  return {
    getState: () => current,
    subscribe: (listener: (inputs: MusicCueInputs) => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    update: (inputs: MusicCueInputs) => {
      current = inputs;
      for (const listener of listeners) listener(inputs);
    },
  };
};

const phaseFor = (phase: ExerciseState["encounter"]["phase"] | null): MusicCueInputs["phase"] => {
  if (phase === "complete") return "round_result";
  if (phase === "timeout") return "defeat";
  return phase;
};

export const useExerciseAudio = (state: ExerciseState | null) => {
  const effects = useMemo(() => createEncounterEffects(), []);
  const source = useMemo(() => cueSource(), []);
  useEffect(() => attachMusicCueInputs(source), [source]);
  useEffect(() => {
    const encounter = state?.encounter ?? null;
    effects(encounter);
    source.update({
      inSession: state !== null,
      assaultTheme: "harker",
      phase: phaseFor(encounter?.phase ?? null),
      coreIntegrityFraction: (encounter?.coreIntegrity ?? 100) / 100,
    });
  }, [source, state, effects]);
};
