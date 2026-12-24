import type { EncounterResult } from "../../game/tactical";
import { waveReward, type ExerciseRuntime, type ExerciseState } from "../../game/exercise";
import type { ExerciseSessionController } from "../../application/useExerciseSession";
import { useEncounterControls } from "../../application/encounterSurface";
import { enemyCopy } from "../../presentation/entityCopy";
import { traitKey } from "../../presentation/harkerThreats";
import { ReportStats } from "../WaveReport";
import type { TacticalPresentation } from "../../presentation/tactical";

type CatalystReport = NonNullable<EncounterResult["report"]["catalyst"]>;
const sourceLabel = (report: CatalystReport, id: string, presentation: TacticalPresentation) => {
  const source = report.sources[id];
  return presentation.translator.text("catalyst.installation", {
    name: source
      ? presentation.towers.name(source.chassisId)
      : presentation.translator.text("catalyst.device"),
    number: Object.keys(report.sources).indexOf(id) + 1,
  });
};

export const ExerciseReport = ({
  state,
  runtime,
  controller,
}: {
  state: ExerciseState;
  runtime: ExerciseRuntime;
  controller: ExerciseSessionController;
}) => {
  const { presentation } = useEncounterControls();
  const { translator, formatters } = presentation;
  const result = state.encounter.result;
  if (!result) return null;
  const report = result.report;
  const complete = result.termination === "complete";
  const final = complete && state.waveIndex + 1 === runtime.definition.waves.length;
  const stats = [
    { label: translator.text("ui.progress.neutralized"), value: String(report.killed) },
    { label: translator.text("ui.progress.breaches"), value: String(report.breached) },
    {
      label: translator.text("ui.progress.core"),
      value: formatters.percent(state.encounter.coreIntegrity / 100, 0),
    },
  ];

  return (
    <section className="exercise-report" data-testid="exercise-report" aria-live="polite">
      <h2>{translator.text(reportTitle(result.termination, final))}</h2>
      <RunScore state={state} final={final} />
      <div className="exercise-actions">
        {complete && !final && (
          <button
            type="button"
            className="primary-action"
            onClick={() => controller.dispatch({ type: "continue_wave" })}
          >
            {translator.text("catalyst.next")}
          </button>
        )}
        {state.checkpoint && (
          <button type="button" onClick={() => controller.dispatch({ type: "retry_wave" })}>
            {translator.text("catalyst.retry")}
          </button>
        )}
      </div>
      <ReportStats entries={stats} />
      {complete && (
        <p className="exercise-reward">
          {translator.text("catalyst.earned", {
            matter: formatters.number(waveReward(runtime.context(state))),
          })}
        </p>
      )}
      <RouteReport report={report} guidance={Boolean(controller.session?.guidance) && !final} />
      {report.catalyst && <DeviceReport catalyst={report.catalyst} />}
    </section>
  );
};

const LastBreach = ({ guidance }: { guidance: boolean }) => {
  const { encounter, presentation } = useEncounterControls();
  const { translator, enemyDefinition } = presentation;
  const breach = encounter.events.find(
    (event) => event.encounterId === encounter.definition.id && event.code === "core_breached"
  );
  if (!breach || !("enemyType" in breach.parameters) || !("coreDamage" in breach.parameters))
    return null;
  const { enemyType, coreDamage } = breach.parameters;
  const name = enemyCopy(enemyDefinition(enemyType), translator).name;
  return (
    <>
      <p className="coverage-warning">
        {translator.text("catalyst.lastBreach", { name, damage: coreDamage })}
      </p>
      {guidance && <p>{translator.text(traitKey(enemyType))}</p>}
    </>
  );
};

const RouteReport = ({
  report,
  guidance,
}: {
  report: EncounterResult["report"];
  guidance: boolean;
}) => {
  const { translator } = useEncounterControls().presentation;
  return (
    <>
      <h3>{translator.text("catalyst.routes")}</h3>
      {Object.keys(report.breachesByRoute).length > 0 ? (
        <ul>
          {Object.entries(report.breachesByRoute).map(([route, count]) => (
            <li key={route}>{translator.text("catalyst.routeBreaches", { route, count })}</li>
          ))}
        </ul>
      ) : (
        <p>{translator.text("catalyst.clearRoutes")}</p>
      )}
      {report.breached > 0 && <LastBreach guidance={guidance} />}
      {report.breached > 0 && guidance && (
        <p className="exercise-guidance">{translator.text("catalyst.reinforce")}</p>
      )}
    </>
  );
};

const DeviceReport = ({
  catalyst,
}: {
  catalyst: NonNullable<EncounterResult["report"]["catalyst"]>;
}) => {
  const { presentation } = useEncounterControls();
  const { translator, formatters } = presentation;
  const label = (id: string) => sourceLabel(catalyst, id, presentation);
  return (
    <>
      {Object.values(catalyst.directBySource).some((source) => source.shots > 0) && (
        <h3>{translator.text("catalyst.directOutput")}</h3>
      )}
      <ul>
        {Object.entries(catalyst.directBySource)
          .filter(([, result]) => result.shots > 0 || result.damage > 0)
          .map(([id, result]) => (
            <li key={id}>
              {label(id)}:{" "}
              {translator.text("catalyst.directStats", {
                damage: formatters.number(result.damage),
                shots: result.shots,
                kills: result.kills,
              })}
            </li>
          ))}
      </ul>
      <CatalystOutcomes catalyst={catalyst} />
      {catalyst.accounting.accepted > 0 && <ChargeReport catalyst={catalyst} />}
    </>
  );
};

const CatalystOutcomes = ({ catalyst }: { catalyst: CatalystReport }) => {
  const { encounter, presentation } = useEncounterControls();
  const { towers, translator, formatters } = presentation;
  const sources = Object.entries(catalyst.sources);
  const discharges = sources.filter(
    ([, source]) => towers.device(source.chassisId)?.kind === "discharge"
  );
  const fields = sources.filter(([, source]) => towers.device(source.chassisId)?.kind === "field");
  const fieldAdvice = (id: string) => {
    if (!catalyst.fieldByDevice[id]?.servicedEnemySeconds)
      return translator.text(
        catalyst.accounting.accepted > 0 ? "catalyst.fieldIdle" : "catalyst.fieldEmpty"
      );
    const tower = encounter.towers[id];
    if (!tower) return translator.text("catalyst.fieldGone");
    const plan = towers.catalystPlan(encounter, tower, null);
    return translator.text(plan?.speedsUpMost ? "catalyst.fieldRisk" : "catalyst.fieldWorked");
  };
  return (
    <>
      {discharges.length > 0 && (
        <>
          <h3>{translator.text("catalyst.discharge")}</h3>
          <ul>
            {discharges.map(([id]) => {
              const result = catalyst.damageByDevice[id];
              return (
                <li key={id}>
                  {sourceLabel(catalyst, id, presentation)} ·{" "}
                  {result
                    ? translator.text("catalyst.dischargeOutput", {
                        damage: formatters.number(result.actual),
                        kills: result.kills,
                      })
                    : translator.text("catalyst.dischargeIdle")}
                </li>
              );
            })}
          </ul>
        </>
      )}
      {fields.length > 0 && (
        <>
          <h3>{translator.text("catalyst.fieldExposure")}</h3>
          <ul>
            {fields.map(([id]) => (
              <li key={id}>
                {sourceLabel(catalyst, id, presentation)} · {fieldAdvice(id)}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
};

const reportTitle = (termination: EncounterResult["termination"], final: boolean) => {
  if (final) return "catalyst.complete";
  if (termination === "complete") return "catalyst.report";
  if (termination === "timeout") return "catalyst.timeout";
  return "catalyst.defeat";
};
const ChargeReport = ({
  catalyst,
}: {
  catalyst: NonNullable<EncounterResult["report"]["catalyst"]>;
}) => {
  const { presentation } = useEncounterControls();
  const { translator, formatters } = presentation;
  const chargeStats = catalyst
    ? [
        {
          label: translator.text("catalyst.input"),
          value: formatters.number(catalyst.accounting.accepted),
        },
        {
          label: translator.text("catalyst.consumed"),
          value: formatters.number(catalyst.accounting.consumed),
        },
        {
          label: translator.text("catalyst.decayed"),
          value: formatters.number(catalyst.accounting.decay),
        },
        {
          label: translator.text("catalyst.lost"),
          value: formatters.number(
            catalyst.accounting.death + catalyst.accounting.breach + catalyst.accounting.cleanup
          ),
        },
        {
          label: translator.text("catalyst.damage"),
          value: formatters.number(
            Object.values(catalyst.damageByDevice).reduce((sum, entry) => sum + entry.actual, 0)
          ),
        },
      ]
    : [];
  return (
    <>
      <h3>{translator.text("catalyst.accounting")}</h3>
      <ReportStats entries={chargeStats} />
      {catalyst.accounting.consumed > 0 && (
        <>
          <h3>{translator.text("catalyst.assists")}</h3>
          <ul>
            {Object.entries(catalyst.accountingBySource)
              .filter(([, account]) => account.consumed > 0)
              .map(([id, account]) => {
                return (
                  <li key={id}>
                    {sourceLabel(catalyst, id, presentation)}: {formatters.number(account.consumed)}
                  </li>
                );
              })}
          </ul>
        </>
      )}
    </>
  );
};

const RunScore = ({ state, final }: { state: ExerciseState; final: boolean }) => {
  const { translator } = useEncounterControls().presentation;
  if (!final) return null;
  const breaches = state.reports.reduce((total, entry) => total + entry.report.breached, 0);
  const kills = state.reports.reduce((total, entry) => total + entry.report.killed, 0);
  return (
    <div className="run-score">
      <p className="crew-line">{translator.text("catalyst.victory")}</p>
      {breaches === 0 && <strong>{translator.text("catalyst.perfect")}</strong>}
      <p>{translator.text("catalyst.runScore", { kills, breaches })}</p>
    </div>
  );
};
