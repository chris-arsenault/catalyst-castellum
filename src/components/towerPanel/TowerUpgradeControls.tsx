import { useEncounterControls } from "../../application/encounterSurface";
import type { EncounterTower } from "../../game/tactical";
import { upgradeKey } from "../../presentation/towerCopy";

export const Coverage = ({ tower, upgrade }: { tower: EncounterTower; upgrade: boolean }) => {
  const { presentation, encounter, focusedRouteId } = useEncounterControls();
  const { towers, translator } = presentation;
  const count = towers.coveredCells(encounter, tower, focusedRouteId).length;
  if (!count)
    return (
      <small className="coverage-warning">
        {translator.text(upgrade ? "catalyst.specializeMiss" : "catalyst.misses")}
      </small>
    );
  return <small className="coverage-value">{translator.text("catalyst.covered", { count })}</small>;
};

export const TowerUpgradeControls = ({ tower }: { tower: EncounterTower }) => {
  const { formatters, evaluate, towers, translator } = useEncounterControls().presentation;
  const encounter = useEncounterControls().encounter;
  const dispatch = useEncounterControls().dispatch;
  const definition = towers.definition(tower.chassisId);
  const stats = towers.stats(tower, encounter);
  const damage = towers.packetDamage(tower.chassisId);
  return (
    <>
      <h4>
        {translator.text(
          definition.upgradeLimit === 1 ? "catalyst.specialize" : "tower.panel.upgrades"
        )}
      </h4>
      <div className="tower-upgrade-list">
        {definition.upgrades.map((upgrade) => {
          const installed = tower.upgrades.includes(upgrade.id);
          if (definition.upgradeLimit === 1 && tower.upgrades.length && !installed) return null;
          const command = {
            type: "upgrade_tower",
            towerId: tower.id,
            upgradeId: upgrade.id,
          } as const;
          const decision = evaluate(encounter, command);
          const upgraded = {
            ...tower,
            upgrades: [...new Set([...tower.upgrades, ...upgrade.requires, upgrade.id])],
          };
          const after = towers.stats(upgraded, encounter);
          const delta = translator.text("tower.panel.upgradeDelta", {
            damage: `${formatters.number(damage * stats.damageMultiplier)}→${formatters.number(damage * after.damageMultiplier)}`,
            cadence: `${formatters.number(stats.cadence)}→${formatters.number(after.cadence)}`,
            range: `${formatters.number(stats.range)}→${formatters.number(after.range)}`,
            targets: `${stats.targetCap}→${after.targetCap}`,
            arc: `${formatters.number(stats.firingArc, 0)}→${formatters.number(after.firingArc, 0)}`,
          });
          return (
            <button
              key={upgrade.id}
              type="button"
              data-testid={`tower-upgrade-${upgrade.id}`}
              disabled={installed || !decision.allowed}
              onClick={() => dispatch(command)}
            >
              <strong>{translator.text(upgradeKey(upgrade.id))}</strong>
              <span>
                {installed
                  ? translator.text("tower.panel.upgradeInstalled")
                  : translator.text("tower.panel.upgradeAction", { cost: upgrade.cost })}
              </span>
              {!installed && (
                <small>
                  {definition.upgradeLimit === 1
                    ? translator.text("tower.panel.output", {
                        damage: formatters.number(damage * after.damageMultiplier),
                        cadence: formatters.number(after.cadence, 2),
                        range: formatters.number(after.range),
                      })
                    : delta}
                </small>
              )}
              {!installed && <Coverage tower={upgraded} upgrade />}
            </button>
          );
        })}
      </div>
    </>
  );
};
