import type { LevelId } from "../types";

export const NARRATIVE_ACT_IDS = ["good_standing", "same_grade", "new_boundary"] as const;
export type NarrativeActId = (typeof NARRATIVE_ACT_IDS)[number];

/** Persisted cast IDs. The two callers keep separate portraits until their identities emerge. */
export const NARRATIVE_SPEAKER_IDS = [
  "malk_tern",
  "tkesh",
  "mavo",
  "surveyor",
  "buyer",
  "vela_norr",
  "daro_venn",
  "kethra",
  "soft_wake",
  "dern_talish",
  "rig_telemetry",
] as const;
export type NarrativeSpeakerId = (typeof NARRATIVE_SPEAKER_IDS)[number];

export const NARRATIVE_SITE_IDS = [
  "claim_8_delta",
  "harkers_brace",
  "twelve_cask",
  "morrow_pocket",
  "kettleblack",
  "cordon_41",
  "junction_l6",
  "pell_cut",
  "station_14",
  "vasker_store",
  "lane_six",
  "pell_cordon",
] as const;
export type NarrativeSiteId = (typeof NARRATIVE_SITE_IDS)[number];

export interface NarrativeDialogueLineDefinition {
  readonly id: string;
  readonly speakerId: NarrativeSpeakerId;
}

export interface NarrativeActDefinition {
  readonly id: NarrativeActId;
  readonly order: number;
}

export interface NarrativeSiteDefinition {
  readonly id: NarrativeSiteId;
  readonly actId: NarrativeActId;
  readonly order: number;
  /** Combat baseline shared with the town’s five waves. */
  readonly authoredEnemyLevel: number;
  readonly mapPosition: Readonly<{ x: number; y: number }>;
  /** Mechanical binding for the corresponding town on the Board route. */
  readonly levelId: LevelId | null;
  readonly briefingDialogue: readonly NarrativeDialogueLineDefinition[];
  readonly passageDialogue: readonly NarrativeDialogueLineDefinition[];
  readonly debriefDialogue: readonly NarrativeDialogueLineDefinition[];
}

const lines = (
  ...definitions: readonly (readonly [id: string, speakerId: NarrativeSpeakerId])[]
): readonly NarrativeDialogueLineDefinition[] =>
  definitions.map(([id, speakerId]) => ({ id, speakerId }));

export const NARRATIVE_ACTS: Readonly<Record<NarrativeActId, NarrativeActDefinition>> = {
  good_standing: { id: "good_standing", order: 1 },
  same_grade: { id: "same_grade", order: 2 },
  new_boundary: { id: "new_boundary", order: 3 },
};

export const NARRATIVE_SITES: readonly NarrativeSiteDefinition[] = [
  {
    id: "claim_8_delta",
    actId: "good_standing",
    order: 1,
    authoredEnemyLevel: 20,
    mapPosition: { x: 8, y: 76 },
    levelId: "claim_8_delta",
    briefingDialogue: lines(
      ["clean_ledger", "malk_tern"],
      ["empty_spine", "mavo"],
      ["read_from_core", "tkesh"]
    ),
    passageDialogue: lines(["opening", "tkesh"], ["reply", "malk_tern"], ["turn", "mavo"]),
    debriefDialogue: lines(["license_stands", "malk_tern"], ["mounts_carry_hush", "tkesh"]),
  },
  {
    id: "harkers_brace",
    actId: "good_standing",
    order: 2,
    authoredEnemyLevel: 21,
    mapPosition: { x: 20, y: 61 },
    levelId: "harkers_brace",
    briefingDialogue: lines(
      ["brace_terms", "malk_tern"],
      ["cell_train", "mavo"],
      ["quiet_beyond_cut", "tkesh"]
    ),
    passageDialogue: lines(["opening", "mavo"], ["reply", "tkesh"], ["turn", "mavo"]),
    debriefDialogue: lines(["coherent_timing", "surveyor"], ["clock_disagreement", "tkesh"]),
  },
  {
    id: "twelve_cask",
    actId: "good_standing",
    order: 3,
    authoredEnemyLevel: 22,
    mapPosition: { x: 31, y: 72 },
    levelId: "twelve_cask",
    briefingDialogue: lines(
      ["storage_claim", "malk_tern"],
      ["raw_return", "surveyor"],
      ["discard_premium", "buyer"]
    ),
    passageDialogue: lines(["opening", "tkesh"], ["reply", "mavo"], ["turn", "tkesh"]),
    debriefDialogue: lines(
      ["same_harmonic", "tkesh"],
      ["receipt_cleared", "buyer"],
      ["preserve_timing", "surveyor"]
    ),
  },
  {
    id: "morrow_pocket",
    actId: "good_standing",
    order: 4,
    authoredEnemyLevel: 23,
    mapPosition: { x: 41, y: 55 },
    levelId: "morrow_pocket",
    briefingDialogue: lines(
      ["solo_claim", "malk_tern"],
      ["complete_return", "surveyor"],
      ["sealed_fraction", "buyer"]
    ),
    passageDialogue: lines(["opening", "malk_tern"], ["reply", "tkesh"], ["turn", "malk_tern"]),
    debriefDialogue: lines(
      ["one_grade", "tkesh"],
      ["buyer_knows_next", "mavo"],
      ["boundary_request", "surveyor"]
    ),
  },
  {
    id: "kettleblack",
    actId: "same_grade",
    order: 5,
    authoredEnemyLevel: 24,
    mapPosition: { x: 52, y: 44 },
    levelId: "kettleblack",
    briefingDialogue: lines(
      ["mark_dark_grains", "surveyor"],
      ["premium_doubles", "buyer"],
      ["field_has_edges", "tkesh"]
    ),
    passageDialogue: lines(["opening", "mavo"], ["reply", "malk_tern"], ["turn", "mavo"]),
    debriefDialogue: lines(
      ["unauthored_pattern", "mavo"],
      ["council_channel", "rig_telemetry"],
      ["meeting_offer", "surveyor"]
    ),
  },
  {
    id: "cordon_41",
    actId: "same_grade",
    order: 6,
    authoredEnemyLevel: 25,
    mapPosition: { x: 62, y: 55 },
    levelId: "cordon_41",
    briefingDialogue: lines(
      ["identity", "vela_norr"],
      ["reach_costs_people", "vela_norr"],
      ["wall_is_working", "mavo"]
    ),
    passageDialogue: lines(["opening", "vela_norr"], ["reply", "malk_tern"], ["turn", "vela_norr"]),
    debriefDialogue: lines(
      ["same_material", "vela_norr"],
      ["related_across_distance", "tkesh"],
      ["buyer_trace", "rig_telemetry"]
    ),
  },
  {
    id: "junction_l6",
    actId: "same_grade",
    order: 7,
    authoredEnemyLevel: 26,
    mapPosition: { x: 72, y: 38 },
    levelId: "junction_l6",
    briefingDialogue: lines(
      ["identity", "daro_venn"],
      ["scale_solves_exposure", "daro_venn"],
      ["left_clean", "malk_tern"]
    ),
    passageDialogue: lines(["opening", "mavo"], ["reply", "tkesh"], ["turn", "mavo"]),
    debriefDialogue: lines(
      ["test_scheduled", "daro_venn"],
      ["samples_answer", "vela_norr"],
      ["choose_distance", "tkesh"]
    ),
  },
  {
    id: "pell_cut",
    actId: "same_grade",
    order: 8,
    authoredEnemyLevel: 27,
    mapPosition: { x: 82, y: 48 },
    levelId: "pell_cut",
    briefingDialogue: lines(
      ["parallel_arrays", "daro_venn"],
      ["stop_condition", "malk_tern"],
      ["pattern_listens", "tkesh"]
    ),
    passageDialogue: lines(["opening", "vela_norr"], ["reply", "malk_tern"], ["turn", "vela_norr"]),
    debriefDialogue: lines(
      ["distress_call", "rig_telemetry"],
      ["call_counts", "malk_tern"],
      ["cordon_mobilizing", "vela_norr"]
    ),
  },
  {
    id: "station_14",
    actId: "new_boundary",
    order: 9,
    authoredEnemyLevel: 28,
    mapPosition: { x: 83, y: 27 },
    levelId: "station_14",
    briefingDialogue: lines(
      ["field_command", "kethra"],
      ["cutter_first", "kethra"],
      ["two_boundaries", "soft_wake"]
    ),
    passageDialogue: lines(["opening", "soft_wake"], ["reply", "malk_tern"], ["turn", "soft_wake"]),
    debriefDialogue: lines(
      ["buoys_recovered", "mavo"],
      ["new_voice", "soft_wake"],
      ["near_voice_designation", "rig_telemetry"]
    ),
  },
  {
    id: "vasker_store",
    actId: "new_boundary",
    order: 10,
    authoredEnemyLevel: 29,
    mapPosition: { x: 70, y: 17 },
    levelId: "vasker_store",
    briefingDialogue: lines(
      ["grain_locus", "soft_wake"],
      ["room_overlap", "soft_wake"],
      ["quiet_glass_recipe", "mavo"]
    ),
    passageDialogue: lines(["opening", "vela_norr"], ["reply", "soft_wake"], ["turn", "vela_norr"]),
    debriefDialogue: lines(
      ["closure_mass", "vela_norr"],
      ["voice_tracks_process", "soft_wake"],
      ["lane_six_warning", "kethra"]
    ),
  },
  {
    id: "lane_six",
    actId: "new_boundary",
    order: 11,
    authoredEnemyLevel: 30,
    mapPosition: { x: 82, y: 9 },
    levelId: "lane_six",
    briefingDialogue: lines(
      ["first_threshold_review", "kethra"],
      ["mission_authority", "dern_talish"],
      ["hold_real_boundary", "soft_wake"]
    ),
    passageDialogue: lines(["opening", "tkesh"], ["reply", "daro_venn"], ["turn", "dern_talish"]),
    debriefDialogue: lines(
      ["lane_secure", "kethra"],
      ["pell_stabilizing", "vela_norr"],
      ["final_authorization", "dern_talish"]
    ),
  },
  {
    id: "pell_cordon",
    actId: "new_boundary",
    order: 12,
    authoredEnemyLevel: 31,
    mapPosition: { x: 94, y: 22 },
    levelId: "pell_cordon",
    briefingDialogue: lines(
      ["council_mission", "malk_tern"],
      ["cordon_ready", "kethra"],
      ["voice_inside_route", "soft_wake"],
      ["process_has_pattern", "tkesh"]
    ),
    passageDialogue: lines(["opening", "daro_venn"], ["reply", "soft_wake"], ["turn", "malk_tern"]),
    debriefDialogue: lines(
      ["bring_people_home", "kethra"],
      ["debt_remains", "mavo"],
      ["boundary_holds", "dern_talish"],
      ["new_method_recorded", "vela_norr"]
    ),
  },
];

export const NARRATIVE_SITES_BY_ID: Readonly<Record<NarrativeSiteId, NarrativeSiteDefinition>> =
  Object.fromEntries(NARRATIVE_SITES.map((site) => [site.id, site])) as Record<
    NarrativeSiteId,
    NarrativeSiteDefinition
  >;

export const NARRATIVE_ROUTE_EDGES: readonly Readonly<{
  from: NarrativeSiteId;
  to: NarrativeSiteId;
}>[] = NARRATIVE_SITES.slice(1).map((site, index) => ({
  from: NARRATIVE_SITES[index]!.id,
  to: site.id,
}));

export const NARRATIVE_SITE_BY_LEVEL: Readonly<Record<LevelId, NarrativeSiteId>> = {
  claim_8_delta: "claim_8_delta",
  harkers_brace: "harkers_brace",
  twelve_cask: "twelve_cask",
  morrow_pocket: "morrow_pocket",
  kettleblack: "kettleblack",
  cordon_41: "cordon_41",
  junction_l6: "junction_l6",
  pell_cut: "pell_cut",
  station_14: "station_14",
  vasker_store: "vasker_store",
  lane_six: "lane_six",
  pell_cordon: "pell_cordon",
};

export const narrativeSiteForLevel = (levelId: LevelId): NarrativeSiteDefinition =>
  NARRATIVE_SITES_BY_ID[NARRATIVE_SITE_BY_LEVEL[levelId]];

export const narrativeSiteAfter = (
  site: Pick<NarrativeSiteDefinition, "order">
): NarrativeSiteDefinition | null => NARRATIVE_SITES[site.order] ?? null;

export const narrativeSiteOpensAct = (site: NarrativeSiteDefinition): boolean =>
  NARRATIVE_SITES.find(({ actId }) => actId === site.actId)?.id === site.id;

const validateDialogue = (
  site: NarrativeSiteDefinition,
  dialogue: readonly NarrativeDialogueLineDefinition[]
): readonly string[] => {
  const issues: string[] = [];
  if (new Set(dialogue.map(({ id }) => id)).size !== dialogue.length) {
    issues.push(`${site.id} repeats a dialogue line ID within one phase.`);
  }
  for (const line of dialogue) {
    if (!NARRATIVE_SPEAKER_IDS.includes(line.speakerId)) {
      issues.push(`${site.id}.${line.id} references an unknown speaker.`);
    }
  }
  return issues;
};

const validateNarrativeSite = (site: NarrativeSiteDefinition): readonly string[] => {
  const issues: string[] = [];
  if (!(site.actId in NARRATIVE_ACTS)) issues.push(`${site.id} references an unknown act.`);
  if (site.authoredEnemyLevel < 1 || site.authoredEnemyLevel > 99) {
    issues.push(`${site.id} authors an enemy level outside 1-99.`);
  }
  if (site.mapPosition.x < 0 || site.mapPosition.x > 100) {
    issues.push(`${site.id} has an out-of-bounds map x position.`);
  }
  if (site.mapPosition.y < 0 || site.mapPosition.y > 100) {
    issues.push(`${site.id} has an out-of-bounds map y position.`);
  }
  return [
    ...issues,
    ...validateDialogue(site, site.briefingDialogue),
    ...validateDialogue(site, site.debriefDialogue),
    ...validateDialogue(site, site.passageDialogue),
  ];
};

const validateSiteOrder = (): readonly string[] => {
  const issues: string[] = [];
  const orders = NARRATIVE_SITES.map(({ order }) => order);
  if (new Set(orders).size !== orders.length) issues.push("Narrative site orders must be unique.");
  if (orders.some((order, index) => order !== index + 1)) {
    issues.push("Narrative site orders must form one contiguous route.");
  }
  return issues;
};

const validateLevelBindings = (): readonly string[] => {
  const issues: string[] = [];
  for (const levelId of Object.keys(NARRATIVE_SITE_BY_LEVEL) as LevelId[]) {
    if (narrativeSiteForLevel(levelId).levelId !== levelId) {
      issues.push(`${levelId} and its narrative site mapping disagree.`);
    }
  }
  return issues;
};

export const validateNarrativeCampaign = (): readonly string[] => [
  ...validateSiteOrder(),
  ...NARRATIVE_SITES.flatMap(validateNarrativeSite),
  ...validateLevelBindings(),
];
