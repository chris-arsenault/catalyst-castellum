import { useEncounterSurface } from "../../application/encounterSurface";
import { previewWeapon, type TowerPlacementPreview } from "../../presentation/towerPlanning";

export const TowerPlacementFeedback = ({ preview }: { preview: TowerPlacementPreview | null }) => {
  const surface = useEncounterSurface();
  const { commandCopy } = surface.presentation;
  const reason = preview ? commandCopy({ code: preview.reason, cost: preview.cost }) : null;
  if (preview?.allowed) {
    const {
      encounter,
      focusedRouteId,
      presentation: { towers, translator },
    } = surface;
    const tower = previewWeapon(encounter, preview, towers);
    const plan = towers.catalystPlan(encounter, tower, focusedRouteId);
    if (plan)
      return (
        <div
          className={plan.warning ? "tower-placement-feedback" : "tower-placement-feedback covered"}
          role="status"
        >
          {plan.hint}
          {plan.direction && <span className="field-direction">{plan.direction}</span>}
        </div>
      );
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
