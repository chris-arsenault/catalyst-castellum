import { useState } from "react";
import type { ExerciseRuntime, ExerciseState } from "../../game/exercise";
import { enemyStatsAtLevel, type EncounterDefinition } from "../../game/tactical";
import type { EnemyType } from "../../game/types";
import { useEncounterControls } from "../../application/encounterSurface";
import { enemyCopy } from "../../presentation/entityCopy";

import { traitKey } from "../../presentation/harkerThreats";

const Incoming = ({ entries }: { entries: EncounterDefinition["wave"] }) => {
  const [selected, select] = useState<EnemyType | null>(null);
  const { translator, enemyDefinition } = useEncounterControls().presentation;
  const composition = [...new Set(entries.map((spawn) => spawn.type))];
  const spawn = entries.find((entry) => entry.type === selected);
  const stats = spawn && enemyStatsAtLevel(enemyDefinition(spawn.type), spawn.level);
  return (
    <>
      {composition.map((type) => (
        <button
          type="button"
          key={type}
          className="incoming-unit"
          aria-expanded={type === selected}
          onClick={() => select(type === selected ? null : type)}
        >
          <span aria-hidden="true" className={`threat-sprite threat-${type}`} />
          {translator.text("catalyst.forecastEnemy", {
            name: enemyCopy(enemyDefinition(type), translator).name,
            count: entries.filter((entry) => entry.type === type).length,
          })}
        </button>
      ))}
      {spawn && stats && (
        <p className="threat-details">
          {translator.text("catalyst.threat", {
            health: Math.ceil(stats.health),
            damage: stats.coreDamage,
            trait: translator.text(traitKey(spawn.type)),
          })}
        </p>
      )}
    </>
  );
};

export const ExerciseForecast = ({
  state,
  runtime,
}: {
  state: ExerciseState;
  runtime: ExerciseRuntime;
}) => {
  const { presentation, focusedRouteId, focusRoute } = useEncounterControls();
  const { translator, formatters } = presentation;
  const context = runtime.context(state);
  const wave = context.definition.wave;
  const seconds = (tick = 0) => formatters.number(tick * context.combat.tickSeconds, 1);
  const routes = [...new Set(wave.map((spawn) => spawn.routeId))];
  return (
    <section className="exercise-forecast" aria-label={translator.text("ui.phaseHud.waveForecast")}>
      <h2>
        {translator.text(`catalyst.wave.${Math.min(4, state.waveIndex) as 0 | 1 | 2 | 3 | 4}`)}
      </h2>
      <p>
        {translator.text("catalyst.forecast", {
          count: wave.length,
          first: seconds(wave[0]?.tick),
          last: seconds(wave.at(-1)?.tick),
        })}
      </p>
      <p className="crew-line">
        {translator.text(`catalyst.story.${state.waveIndex as 0 | 1 | 2 | 3 | 4}`)}
      </p>
      <ul>
        {routes.map((route) => {
          const entries = wave.filter((spawn) => spawn.routeId === route);
          return (
            <li key={`${state.waveIndex}:${route}`}>
              <button
                type="button"
                aria-pressed={focusedRouteId === route}
                onClick={() => focusRoute(focusedRouteId === route ? null : route)}
              >
                {translator.text("catalyst.forecastRoute", {
                  route,
                  count: entries.length,
                  first: seconds(entries[0]?.tick),
                  last: seconds(entries.at(-1)?.tick),
                })}
              </button>
              <Incoming entries={entries} />
            </li>
          );
        })}
      </ul>
    </section>
  );
};
