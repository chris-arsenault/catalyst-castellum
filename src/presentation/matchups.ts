import type { GameDefinition } from "../game/definitionTypes";
import type { EnemyDefinition, TowerChassisId, HazardChannels } from "../game/types";
import type { Translator } from "../localization/translator";
import { chassisKey } from "./towerCopy";

/** Per-target, unmodified hits. Secondary bursts, marks and splash depend on the board. */
export const weaponMatchups = (
  enemy: EnemyDefinition,
  available: readonly TowerChassisId[],
  definition: GameDefinition,
  translator: Translator
) => {
  const hits = available.flatMap((id) => {
    const tower = definition.towers[id];
    if (!tower.eligibleLayers.includes(enemy.flying ? "flying" : "ground")) return [];
    let raw = 0;
    let damage = 0;
    for (const { channels } of tower.attack.packets) {
      for (const key of Object.keys(channels) as (keyof HazardChannels)[]) {
        raw += channels[key];
        damage += channels[key] * enemy.hazardMultipliers[key];
      }
    }
    if (raw <= 0) return [];
    return [
      { name: translator.text(chassisKey(id)), damage, factor: damage / raw, role: tower.role },
    ];
  });
  const direct = hits
    .filter(({ role }) => role !== "control" && role !== "support")
    .sort((a, b) => b.factor - a.factor);
  const best = direct[0];
  const resisted = direct.at(-1);
  const bonus =
    best && best.factor >= 1.1
      ? translator.text("ui.waveForecast.match", { tower: best.name, factor: best.factor })
      : null;
  const penalty =
    resisted && resisted.factor <= 0.75
      ? translator.text("ui.waveForecast.match", { tower: resisted.name, factor: resisted.factor })
      : null;
  const shots = hits
    .map(({ name, damage }) => translator.text("ui.waveForecast.hit", { tower: name, damage }))
    .join(" · ");
  return { bonus, penalty, shots };
};
