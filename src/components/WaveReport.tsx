import { RotateCcw } from "lucide-react";
import { useGameStore } from "../application/store";
import { useGamePresentation } from "../application/presentationContext";
import { chassisKey } from "../presentation/towerCopy";
import type { GameState } from "../game/types";
import type { LocaleFormatters } from "../localization/formatters";
import type { Translator } from "../localization/translator";

export interface ReportStatEntry {
  readonly label: string;
  readonly value: string;
}

/** The one stats grid every post-assault report renders. */
export const ReportStats = ({ entries }: { entries: readonly ReportStatEntry[] }) => (
  <dl className="report-stats">
    {entries.map((entry) => (
      <div key={entry.label}>
        <dt>{entry.label}</dt>
        <dd>{entry.value}</dd>
      </div>
    ))}
  </dl>
);

export const roundReportStats = (
  game: GameState,
  translator: Translator,
  formatters: LocaleFormatters
): ReportStatEntry[] => [
  {
    label: translator.text("ui.progress.neutralized"),
    value: String(game.encounter.result?.report.killed ?? 0),
  },
  {
    label: translator.text("ui.progress.breaches"),
    value: String(game.encounter.result?.report.breached ?? 0),
  },
  {
    label: translator.text("ui.progress.core"),
    value: formatters.percent(game.encounter.coreIntegrity / 100, 0),
  },
  {
    label: translator.text("ui.progress.reward"),
    value: String(game.encounter.result?.report.matterHarvested ?? 0),
  },
];

export const ReplayWave = ({ game }: { game: GameState }) => {
  const { runtime, translator } = useGamePresentation();
  const dispatch = useGameStore((state) => state.dispatch);
  const command = { type: "retry_level" } as const;
  if (!runtime.evaluate(game, command).allowed) return null;
  return (
    <div className="wave-replay">
      <button type="button" data-testid="retry-cleared-wave" onClick={() => dispatch(command)}>
        <RotateCcw size={14} />
        {translator.text("ui.outcome.retry")}
      </button>
      <small>{translator.text("ui.progress.replay")}</small>
    </div>
  );
};

const BreachAdvice = ({ game }: { game: GameState }) => {
  const { translator, waveForecast } = useGamePresentation();
  const report = game.encounter.result!.report;
  const forecast = waveForecast(game);
  const route = forecast.routes
    .slice()
    .sort(
      (a, b) => (report.breachesByRoute[b.routeId] ?? 0) - (report.breachesByRoute[a.routeId] ?? 0)
    )[0];
  const last = game.encounter.events.find(
    (event) => event.encounterId === game.encounter.definition.id && event.code === "core_breached"
  )?.parameters;
  const enemy =
    last && "enemyType" in last
      ? forecast.composition.find((entry) => entry.type === last.enemyType)
      : null;
  if (route)
    return (
      <p>
        {translator.text("ui.progress.breach", {
          entry: route.entryLabel,
          count: report.breachesByRoute[route.routeId] ?? 0,
        })}{" "}
        {enemy && translator.text("ui.progress.lastBreach", { enemy: enemy.name })}{" "}
        {enemy?.matchups.bonus
          ? translator.text("ui.progress.counter", { match: enemy.matchups.bonus })
          : translator.text("ui.progress.coverExit")}
      </p>
    );
  return null;
};

export const WaveAdvice = ({ game }: { game: GameState }) => {
  const { translator, runtime } = useGamePresentation();
  const report = game.encounter.result?.report;
  if (!report) return null;
  if (report.breached) return <BreachAdvice game={game} />;
  const towers = Object.values(game.encounter.towers);
  if (!towers.length) return <p>{translator.text("ui.progress.empty")}</p>;
  const wave = runtime.round(game).wave;
  const idle = towers.find((tower) => {
    const layers = runtime.definition.towers[tower.chassisId].eligibleLayers;
    return (
      report.towers[tower.id]?.shots === 0 &&
      wave.some(({ type }) =>
        layers.includes(runtime.definition.enemies[type].flying ? "flying" : "ground")
      )
    );
  });
  const leading = towers.sort((a, b) => b.damageDealt - a.damageDealt)[0]!;
  const focus = idle ?? leading;
  const location = {
    tower: translator.text(chassisKey(focus.chassisId)),
    ...focus.placement.anchor,
  };
  if (idle) return <p>{translator.text("ui.progress.idle", location)}</p>;
  return (
    <p>
      {translator.text("ui.progress.busy", {
        ...location,
        damage: Math.round(leading.damageDealt),
      })}
    </p>
  );
};
