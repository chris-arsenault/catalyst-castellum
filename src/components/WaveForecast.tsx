import { Route, Timer } from "lucide-react";
import { useGameStore } from "../application/store";
import { useGamePresentation } from "../application/presentationContext";
import type { GameState } from "../game/types";
import type { WaveRouteForecastCopy } from "../presentation/waveForecast";

const TraitList = ({ labels, label }: { labels: readonly string[]; label: string }) => {
  if (labels.length === 0) return null;
  return (
    <ul className="wave-forecast-traits" aria-label={label}>
      {labels.map((label) => (
        <li key={label}>{label}</li>
      ))}
    </ul>
  );
};

const Coverage = ({ forecast }: { forecast: WaveRouteForecastCopy }) => (
  <span className="forecast-coverage">
    {forecast.coverage.map((path) => (
      <b key={path.layer} className={path.count ? "" : "uncovered"}>
        {path.label}
      </b>
    ))}
  </span>
);

const RouteSummary = ({ forecast }: { forecast: WaveRouteForecastCopy }) => {
  const { translator } = useGamePresentation();
  const focused = useGameStore((state) => state.focusedRouteId === forecast.routeId);
  const focusRoute = useGameStore((state) => state.focusRoute);
  const action = focused
    ? translator.text("ui.waveForecast.restore")
    : translator.text("ui.waveForecast.focus", { entry: forecast.entryLabel });
  return (
    <div data-route-id={forecast.routeId}>
      <div className="wave-forecast-route route-heading">
        <button
          type="button"
          className="forecast-focus"
          aria-pressed={focused}
          title={action}
          aria-label={action}
          onClick={() => focusRoute(focused ? null : forecast.routeId)}
        >
          <Route size={13} /> {forecast.entryLabel}
          {focused && <span aria-hidden="true"> ×</span>}
        </button>
        <strong>{forecast.totalLabel}</strong>
        <Coverage forecast={forecast} />
      </div>
      <ul className="wave-forecast-composition">
        {forecast.composition.map((enemy) => (
          <li key={enemy.type}>
            <strong>{enemy.countLabel}</strong>
            <span>{enemy.levelLabel}</span>
            {enemy.matchups.bonus && <small>{enemy.matchups.bonus}</small>}
            {enemy.matchups.penalty && <small className="resisted">{enemy.matchups.penalty}</small>}
          </li>
        ))}
      </ul>
      <div className="wave-forecast-route">
        <span>
          <Timer size={13} /> {forecast.cadenceLabel}
        </span>
        <span>{forecast.arrivalWindowLabel}</span>
      </div>
      <TraitList
        labels={forecast.traitLabels}
        label={translator.text("ui.waveForecast.formationTraits")}
      />
    </div>
  );
};

export const WaveForecastStrip = ({ game }: { game: GameState }) => {
  const { translator, waveForecast } = useGamePresentation();
  const forecast = waveForecast(game);
  return (
    <section className="wave-forecast-strip" data-testid="wave-forecast-strip">
      <header>
        <span>{translator.text("ui.waveForecast.kicker")}</span>
        <strong>{forecast.totalLabel}</strong>
        <span>{forecast.rewardLabel}</span>
        <span className="forecast-key">{translator.text("ui.waveForecast.reach")}</span>
      </header>
      <div className="wave-forecast-routes">
        {forecast.routes.map((route) => (
          <RouteSummary key={route.routeId} forecast={route} />
        ))}
      </div>
    </section>
  );
};

const RouteDetails = ({ forecast }: { forecast: WaveRouteForecastCopy }) => {
  const { translator } = useGamePresentation();
  return (
    <div data-route-id={forecast.routeId}>
      <div className="wave-forecast-facts">
        <div>
          <span>{translator.text("ui.waveForecast.approach")}</span>
          <strong>{forecast.approachLabel}</strong>
          <Coverage forecast={forecast} />
        </div>
        <div>
          <span>{translator.text("ui.waveForecast.arrivalPattern")}</span>
          <strong>{forecast.cadenceLabel}</strong>
          <small>{forecast.arrivalWindowLabel}</small>
          <small>
            {forecast.arrivalLabel} {forecast.timingLabel}
          </small>
        </div>
      </div>
      <div className="wave-forecast-details-section">
        <span>{translator.text("ui.waveForecast.composition")}</span>
        <ul className="wave-forecast-enemies">
          {forecast.composition.map((enemy) => (
            <li key={enemy.type}>
              <div>
                <strong>{enemy.countLabel}</strong>
                <span>{enemy.levelLabel}</span>
              </div>
              <p>{enemy.description}</p>
              <p className="wave-hit-values">{enemy.matchups.shots}</p>
              <TraitList
                labels={enemy.traitLabels}
                label={translator.text("ui.waveForecast.formationTraits")}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export const WaveForecastDetails = ({ game }: { game: GameState }) => {
  const { translator, waveForecast } = useGamePresentation();
  const forecast = waveForecast(game);
  return (
    <section className="wave-forecast-details" data-testid="wave-forecast-details">
      <div className="wave-forecast-details-heading">
        <div>
          <span>{translator.text("ui.waveForecast.kicker")}</span>
          <h3>{translator.text("ui.waveForecast.title")}</h3>
          <p>{translator.text("ui.waveForecast.base")}</p>
          <p>{translator.text("ui.waveForecast.coverageRule")}</p>
        </div>
        <strong>{forecast.totalLabel}</strong>
      </div>
      {forecast.routes.map((route) => (
        <RouteDetails key={route.routeId} forecast={route} />
      ))}
    </section>
  );
};
