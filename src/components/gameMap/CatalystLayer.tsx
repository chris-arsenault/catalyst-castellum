import { useCallback, useMemo } from "react";
import type { Graphics } from "pixi.js";
import { useEncounterControls } from "../../application/encounterSurface";
import { previewCatalystField, previewDischarge } from "../../game/tactical";
import { previewWeapon, type TowerPlacementPreview } from "../../presentation/towerPlanning";
import { mapViewFor } from "./mapGeometry";
import {
  drawPendingAttacks,
  drawDischargePulses,
  drawFieldArrows,
  drawDischargePreview,
} from "./catalystDrawing";

/** Render committed positions and pure kernel previews; drawings never resolve combat. */
export const CatalystLayer = ({ placement }: { placement: TowerPlacementPreview | null }) => {
  const { encounter, selectedTowerId, presentation, reducedMotion, focusedRouteId } =
    useEncounterControls();
  const selected = !placement && selectedTowerId ? encounter.towers[selectedTowerId] : null;
  const field = selected
    ? previewCatalystField(encounter, selected.id, presentation.context)
    : null;
  const discharge = selected
    ? previewDischarge(encounter, selected.id, presentation.context)
    : null;
  const plan = useMemo(() => {
    if (placement && !placement.allowed) return null;
    const tower = placement ? previewWeapon(encounter, placement, presentation.towers) : selected;
    return tower ? presentation.towers.catalystPlan(encounter, tower, focusedRouteId) : null;
  }, [encounter, placement, selected, presentation, focusedRouteId]);
  const radius = field?.radius ?? discharge?.radius;
  const draw = useCallback(
    (g: Graphics) => {
      g.clear();
      const view = mapViewFor(encounter.map);
      if (plan) {
        for (const cell of plan.shared) {
          const rect = view.gridCellMapRect(cell);
          g.rect(rect.left + 1, rect.top + 1, rect.width - 2, rect.height - 2)
            .fill({ color: 0xf7bb32, alpha: 0.5 })
            .stroke({ color: 0xffe08d, width: 1.6 });
        }
        drawFieldArrows(g, plan.arrows, view, 0.86);
      }
      drawPendingAttacks(g, encounter);
      if (!reducedMotion) drawDischargePulses(g, encounter);
      if (field) {
        drawFieldArrows(g, field.arrows, view, 1);
      }
      if (selected && radius) {
        const origin = view.worldToMapPoint(selected.placement.firingOrigin);
        g.circle(origin.x, origin.y, radius * view.pixelsPerUnit).stroke({
          color: field ? 0x8dc9ff : 0xd6ccff,
          width: 2,
          alpha: 0.6,
        });
      }
      if (discharge) drawDischargePreview(g, encounter, discharge);
    },
    [encounter, selected, plan, field, discharge, reducedMotion, radius]
  );
  return <pixiGraphics draw={draw} eventMode="none" />;
};
