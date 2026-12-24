import { cellKey, gridCellToWorldPoint } from "../game/spatial";
import {
  hasCombatLineOfSight,
  previewCatalystPlacement,
  towerCoversPoint,
  type EncounterContext,
  type EncounterState,
  type EncounterTower,
  type FieldRouteArrow,
} from "../game/tactical";
import type { GridCell } from "../game/types";
import type { Translator } from "../localization/translator";

interface Path {
  routeId: string;
  layer: "ground" | "flying";
  cells: GridCell[];
}

const fieldArrows = (arrows: FieldRouteArrow[], paths: Path[]) => {
  const segments = new Set<string>();
  for (const { cells } of paths) {
    for (let i = 1; i < cells.length; i++) {
      const from = cells[i - 1]!,
        to = cells[i]!;
      segments.add(`${from.column + to.column + 1}:${from.elevation + to.elevation + 1}`);
    }
  }
  return arrows.filter(({ origin }) => segments.has(`${origin.x * 2}:${origin.elevation * 2}`));
};

const overlap = (
  state: EncounterState,
  tower: EncounterTower,
  partners: EncounterTower[],
  paths: Path[],
  context: EncounterContext,
  induction: boolean
) => {
  const mechanics = context.combat.mechanics;
  const reaches = (source: EncounterTower, cell: GridCell, layer: Path["layer"]) => {
    const type = mechanics.kind === "catalyst" ? mechanics.devices[source.chassisId] : null;
    const point = gridCellToWorldPoint(cell);
    if (!type) return false;
    if (type.kind === "weapon")
      return towerCoversPoint(state, source, point, layer, context.combat);
    const origin = source.placement.firingOrigin;
    return (
      type.eligibleLayers.includes(layer) &&
      Math.hypot(point.x - origin.x, point.elevation - origin.elevation) <= type.radius &&
      hasCombatLineOfSight(state.map, origin, point)
    );
  };
  const shared = new Map<string, GridCell>();
  let covered = false;
  let downstream = false;
  for (const { cells, layer } of paths) {
    let chargedEarlier = false;
    for (const cell of cells) {
      const here = reaches(tower, cell, layer);
      covered ||= here;
      const partnerHere = partners.some((partner) => reaches(partner, cell, layer));
      if (here && partnerHere) shared.set(cellKey(cell), cell);
      const [canCharge, canUse] = induction ? [here, partnerHere] : [partnerHere, here];
      if (chargedEarlier && canUse) downstream = true;
      chargedEarlier ||= canCharge;
    }
  }
  return { shared, covered, downstream };
};

const fieldPreview = (
  state: EncounterState,
  tower: EncounterTower,
  paths: Path[],
  context: EncounterContext,
  translator: Translator,
  defaultMode: "attract" | "repel" | null
) => {
  const installed = state.catalyst?.devices[tower.id];
  const mode = installed?.kind === "field" ? installed.mode : defaultMode;
  const arrows = mode
    ? fieldArrows(
        previewCatalystPlacement(state, tower.placement, mode, tower.chassisId, context),
        paths
      )
    : [];
  const slow = arrows.filter((a) => a.multiplier < 1).length;
  const fast = arrows.filter((a) => a.multiplier > 1).length;
  return {
    arrows,
    speedsUpMost: fast > slow,
    direction: mode
      ? translator.text("catalyst.direction", {
          mode: translator.text(`catalyst.${mode}`),
          slow,
          fast,
        })
      : null,
  };
};

/** Coverage is geometric. Charge still depends on hits, target speed and decay. */
export const catalystPlan = (
  state: EncounterState,
  tower: EncounterTower,
  paths: Path[],
  context: EncounterContext,
  translator: Translator
) => {
  const mechanics = context.combat.mechanics;
  if (mechanics.kind !== "catalyst") return null;
  const device = mechanics.devices[tower.chassisId];
  if (!device || (device.kind === "weapon" && !device.chargePerHit)) return null;
  const induction = device.kind === "weapon";
  const partners = Object.values(state.towers).filter((other) => {
    const candidate = mechanics.devices[other.chassisId];
    if (!candidate || other.id === tower.id) return false;
    return induction
      ? candidate.kind !== "weapon"
      : candidate.kind === "weapon" && candidate.chargePerHit > 0;
  });
  const { shared, covered, downstream } = overlap(
    state,
    tower,
    partners,
    paths,
    context,
    induction
  );
  const thin = shared.size === 1;
  const hint = () => {
    if (!covered) return translator.text("catalyst.misses");
    if (!partners.length)
      return translator.text(induction ? "catalyst.addPartner" : "catalyst.addInduction");
    if (thin) return translator.text("catalyst.thinOverlap");
    if (shared.size) return translator.text("catalyst.overlap", { count: shared.size });
    if (downstream) return translator.text("catalyst.decayRisk");
    return translator.text("catalyst.wrongOrder");
  };
  return {
    shared: [...shared.values()],
    ...fieldPreview(
      state,
      tower,
      paths,
      context,
      translator,
      device.kind === "field" ? device.defaultMode : null
    ),
    warning: thin || !covered || (!shared.size && (!induction || partners.length > 0)),
    hint: hint(),
  };
};
