import { useEncounterControls } from "../../application/encounterSurface";
import {
  previewTowerSupply,
  type EncounterCommand,
  type EncounterTower,
  type EncounterState,
  type EncounterContext,
} from "../../game/tactical";

const SupplyAction = ({ command, label }: { command: EncounterCommand; label: string }) => {
  const { encounter, presentation, dispatch } = useEncounterControls();
  const decision = presentation.evaluate(encounter, command);
  const { translator } = presentation;
  if (!decision.allowed && decision.code !== "insufficient_matter") {
    return <p>{translator.text("tower.panel.supplyRoute")}</p>;
  }
  return (
    <div className="tower-option-row">
      <button type="button" disabled={!decision.allowed} onClick={() => dispatch(command)}>
        {decision.cost
          ? translator.text("tower.panel.supplyCost", { action: label, cost: decision.cost })
          : label}
      </button>
    </div>
  );
};

type Supply = NonNullable<ReturnType<typeof previewTowerSupply>>;

const fuelRoute = (encounter: EncounterState, context: EncounterContext, destination: string) => {
  const process = context.definition.process;
  if (!process || !encounter.process) return null;
  const lines = Object.values(encounter.map.connections).flatMap((line) =>
    line.kind === "gas_line" && line.direction[1] === destination && line.destinationKind === "room"
      ? [{ line, conduit: encounter.process!.gasConduits[line.id]! }]
      : []
  );
  const source = process.supplies.find(
    (candidate) =>
      candidate.phase === "gas" &&
      process.availableSupplyIds.includes(candidate.id) &&
      ((candidate.initial.hydrogen ?? 0) > 0 ||
        (candidate.replenishment.contents.hydrogen ?? 0) > 0)
  );
  const tank = source?.phase === "gas" ? source : null;
  const origin =
    tank && Object.values(encounter.map.rooms).find((r) => r.taps.gas.sourceIds.includes(tank.id));
  const active = lines.find(({ conduit }) => conduit.enabled);
  return { tank, origin, active, idle: lines[0], room: encounter.map.rooms[destination]!.code };
};

type Feed = NonNullable<ReturnType<typeof fuelRoute>>;

const ActiveFeed = ({ feed }: { feed: Feed }) => {
  const {
    encounter,
    presentation: { translator },
  } = useEncounterControls();
  const { tank, origin, room, active } = feed;
  if (!active) return null;
  if (active.conduit.blocked)
    return <p>{translator.text("tower.panel.supplyBlocked", { room })}</p>;
  if (
    tank &&
    origin &&
    active.line.direction[0] === origin.id &&
    tank.replenishment.kind === "matter" &&
    encounter.process!.gasSources[tank.id]!.gas.hydrogen <= 0 &&
    encounter.phase === "build"
  ) {
    const command = { type: "charge_gas_source", sourceId: tank.id } as const;
    return (
      <SupplyAction
        label={translator.text("tower.panel.supplyRefill", { source: tank.code })}
        command={command}
      />
    );
  }
  return (
    <p>
      {translator.text(
        active.conduit.flowCause === "fan"
          ? "tower.panel.supplyMixture"
          : "tower.panel.supplyPriming",
        { room }
      )}
    </p>
  );
};

const SupplyFeed = ({ supply }: { supply: Supply }) => {
  const {
    encounter,
    presentation: { translator, context },
  } = useEncounterControls();
  const destination = supply.destinationRoomId;
  const feed = fuelRoute(encounter, context, destination);
  if (!feed || supply.availableRate > 0) return null;
  const { tank, origin, room, idle } = feed;
  if (feed.active) return <ActiveFeed feed={feed} />;
  if (idle) {
    const command = { type: "set_conduit", connectionId: idle.line.id, enabled: true } as const;
    return (
      <SupplyAction
        label={translator.text("tower.panel.supplyEnable", { room })}
        command={command}
      />
    );
  }
  if (!tank || !origin || origin.id === destination)
    return <p>{translator.text("tower.panel.supplyRoute")}</p>;
  const command = {
    type: "build_connection",
    kind: "gas_line",
    fromRoomId: origin.id,
    toRoomId: destination,
  } as const;
  return (
    <SupplyAction
      label={translator.text("tower.panel.supplyBuild", { source: tank.code, room })}
      command={command}
    />
  );
};

export const TowerSupplyStatus = ({ tower }: { tower: EncounterTower }) => {
  const { presentation, encounter } = useEncounterControls();
  const { translator, towers, formatters, context } = presentation;
  const supply = previewTowerSupply(encounter, tower, context);
  if (!supply) return null;
  const damage =
    towers.packetDamage(tower.chassisId) * towers.stats(tower, encounter).damageMultiplier;
  return (
    <div className="tower-supply-status tower-process-detail" data-testid="tower-supply-status">
      <h4>
        {translator.text(
          supply.mode === "assisted" ? "tower.panel.supplyAssisted" : "tower.panel.supplyDirect"
        )}
      </h4>
      <p>
        {translator.text("tower.panel.supplyPayoff", {
          base: formatters.number(damage),
          assisted: formatters.number(damage * supply.assistedMultiplier),
          fuel: formatters.number(supply.perShot, 2),
        })}
      </p>
      <p>
        {translator.text("tower.panel.supplyStore", {
          stored: formatters.number(supply.storedAmount, 2),
          capacity: formatters.number(supply.capacity),
          shots: Math.floor((supply.storedAmount + 0.0001) / supply.perShot),
        })}
      </p>
      {supply.connectionIds.length > 0 && (
        <p>
          {translator.text("tower.panel.supplyRate", {
            room: encounter.map.rooms[supply.destinationRoomId]!.code,
            available: formatters.number(supply.availableRate, 2),
            demand: formatters.number(supply.demandedRate, 2),
          })}
        </p>
      )}
      <SupplyFeed supply={supply} />
    </div>
  );
};
