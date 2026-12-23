import { useEncounterSurface } from "../../application/encounterSurface";
import { previewWeapon, type TowerPlacementPreview } from "../../presentation/towerPlanning";

export const TowerPlacementFeedback = ({ preview }: { preview: TowerPlacementPreview | null }) => {
  const surface = useEncounterSurface();
  const { commandCopy } = surface.presentation;
  const reason = preview ? commandCopy({ code: preview.reason, cost: preview.cost }) : null;
  const device = preview && surface.presentation.towers.device(preview.chassisId);
  if (preview?.allowed && (!device || device.kind === "weapon")) {
    const {
      encounter,
      focusedRouteId,
      presentation: { towers, translator },
    } = surface;
    const tower = previewWeapon(encounter, preview, towers);
    const count = towers.coveredCells(encounter, tower, focusedRouteId).length;
    return (
      <div
        className={count ? "tower-placement-feedback covered" : "tower-placement-feedback"}
        role="status"
      >
        {count
          ? translator.text("catalyst.covered", { count })
          : translator.text("catalyst.misses")}
      </div>
    );
  }
  return (
    <div className="tower-placement-feedback" role="status" aria-live="polite">
      {reason}
    </div>
  );
};
