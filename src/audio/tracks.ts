import type {
  MusicRendition,
  MusicTrackDefinition,
  MusicTrackName,
  SfxDefinition,
  TrackRendition,
  VoiceName,
} from "./types";

const CHIP_PITCHED: readonly VoiceName[] = ["pulse1", "pulse2", "triangle"];
const CHIP_FULL: readonly VoiceName[] = ["pulse1", "pulse2", "triangle", "noise"];
const MIX_ONLY: readonly VoiceName[] = ["mix"];

const chip = (bpm: number, bars: number, voices: readonly VoiceName[]): TrackRendition => ({
  rendition: "chip",
  bpm,
  beatsPerBar: 4,
  bars,
  voices,
  leadVoice: "pulse1",
});

/**
 * A stereo render from a Voltaflora project or extended score. Tempo
 * and beats-per-bar match the chip rendition so both sit on one grid; only
 * the loop length differs, and it stays a whole number of bars so loop
 * restarts land on that grid too.
 */
const mix = (rendition: MusicRendition, bpm: number, bars: number): TrackRendition => ({
  rendition,
  bpm,
  beatsPerBar: 4,
  bars,
  voices: MIX_ONLY,
  leadVoice: "mix",
});

/**
 * Track metadata mirrors the authored sources in `music/`. Each track ships
 * a default rendition under the chip key. The Penny Pump and Harker’s
 * Brace use a stereo Voltaflora mix. Partitura scores use a set of
 * sample-aligned NES voices and can also declare alternate stereo mixes.
 */
export const MUSIC_TRACKS: Record<MusicTrackName, MusicTrackDefinition> = {
  menu: {
    name: "menu",
    hiFiChance: 0,
    renditions: { chip: mix("chip", 100, 16) },
  },
  interlude: {
    name: "interlude",
    hiFiChance: 0,
    renditions: { chip: chip(92, 20, CHIP_PITCHED) },
  },
  assault: {
    name: "assault",
    hiFiChance: 0.25,
    renditions: {
      chip: chip(132, 32, CHIP_FULL),
      orchestral: mix("orchestral", 132, 66),
      electronic: mix("electronic", 132, 66),
    },
  },
  harker: {
    name: "harker",
    hiFiChance: 0,
    renditions: { chip: mix("chip", 132, 16) },
  },
  danger: {
    name: "danger",
    hiFiChance: 0,
    renditions: { chip: chip(160, 40, CHIP_FULL) },
  },
  boss: {
    name: "boss",
    hiFiChance: 0.4,
    renditions: {
      chip: chip(168, 40, CHIP_FULL),
      orchestral: mix("orchestral", 168, 84),
      electronic: mix("electronic", 168, 84),
    },
  },
};

/**
 * Chip stems keep the flat `audio/<track>/<voice>.ogg` layout; pre-rendered
 * renditions sit one directory deeper under their rendition name.
 */
export const voiceUrl = (
  track: MusicTrackName,
  rendition: MusicRendition,
  voice: VoiceName
): string =>
  rendition === "chip"
    ? `${import.meta.env.BASE_URL}audio/${track}/${voice}.ogg`
    : `${import.meta.env.BASE_URL}audio/${track}/${rendition}/${voice}.ogg`;

/** Every pre-rendered rendition a track declares, in registration order. */
export const hiFiRenditions = (definition: MusicTrackDefinition): readonly TrackRendition[] =>
  Object.values(definition.renditions).filter((entry) => entry.rendition !== "chip");

/**
 * Sound-effect registry. Add entries here as effect assets land in
 * public/audio/sfx/; playback plumbing (bus, caching, one-shot voices,
 * reverb send into the shared FX rack) is already in place.
 */
const effect = (name: string, gain: number, reverb: number): SfxDefinition => ({
  name,
  gain,
  reverb,
  url: `${import.meta.env.BASE_URL}audio/sfx/${name}.ogg`,
});
export const SFX_DEFINITIONS: Record<string, SfxDefinition> = {
  mount: effect("mount", 0.42, 0.18),
  strike: effect("strike", 0.18, 0.12),
  arc: effect("arc", 0.33, 0.22),
  breach: effect("breach", 0.5, 0.14),
  clear: effect("clear", 0.38, 0.3),
};
