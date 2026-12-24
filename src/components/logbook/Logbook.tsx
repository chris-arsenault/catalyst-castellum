import { NotebookPen } from "lucide-react";
import { useCallback, useState } from "react";
import { useExpandSet } from "../../application/hooks";
import { useGamePresentation } from "../../application/presentationContext";
import { useGameStore } from "../../application/store";
import type { GameState } from "../../game/types";
import { narrativeSiteForLevel, NARRATIVE_SITES_BY_ID } from "../../presentation/defaultGame";
import { TransitView } from "./Passage";
import { GraftBoard } from "../GraftBoard";
import { VesselManual } from "../manual/VesselManual";
import { NoticeToast } from "../Modals";
import { AudioControls, BrandLockup, EncyclopediaButton, SaveSlotsButton } from "../ShellControls";
import { ActEntry, SiteEntry } from "./LogbookEntries";
import { HangarButton, LogbookNav } from "./LogbookNav";
import { defaultLogbookSelection, logbookGroups, type LogbookSelection } from "./logbookModel";

const LogbookHeader = () => {
  const { translator } = useGamePresentation();
  return (
    <header className="logbook-header">
      <BrandLockup />
      <div className="logbook-header-title">
        <NotebookPen size={16} />
        <span>{translator.text("ui.logbook.title")}</span>
      </div>
      <div className="logbook-header-controls">
        <AudioControls />
        <SaveSlotsButton />
        <EncyclopediaButton />
      </div>
    </header>
  );
};

const LogbookBody = ({ game }: { game: GameState }) => {
  const groups = logbookGroups(game);
  const currentSite = narrativeSiteForLevel(game.campaign.levelId);
  const graftReady = game.phase === "level_complete";
  const setGraftMode = useGameStore((state) => state.setGraftMode);
  const [selection, setSelection] = useState<LogbookSelection>(() => defaultLogbookSelection(game));
  const acts = useExpandSet([currentSite.actId]);
  const openCurrentContract = useCallback(
    () => setSelection({ kind: "site", siteId: currentSite.id }),
    [currentSite.id]
  );
  const openHangar = useCallback(() => setGraftMode(true), [setGraftMode]);

  return (
    <div className="logbook-body">
      <aside className="logbook-sidebar">
        <LogbookNav
          groups={groups}
          expandedActIds={acts.expanded}
          selection={selection}
          onSelect={setSelection}
          onToggleAct={acts.toggle}
        />
        <HangarButton ready={graftReady} onOpen={openHangar} />
      </aside>
      <main
        key={selection.kind === "site" ? selection.siteId : selection.actId}
        className="logbook-entry"
        data-testid="logbook-entry"
      >
        {selection.kind === "act" ? (
          <ActEntry
            actId={selection.actId}
            currentSite={currentSite}
            onOpenContract={openCurrentContract}
            openable={game.phase === "level_briefing"}
          />
        ) : (
          <SiteEntry
            onReturn={openCurrentContract}
            game={game}
            site={NARRATIVE_SITES_BY_ID[selection.siteId]}
          />
        )}
      </main>
    </div>
  );
};

/**
 * The captain's log: the campaign's meta surface. Acts and their sites read as
 * entries, the hangar opens from the same page, and play starts from the
 * current filing.
 */
export const Logbook = () => {
  const game = useGameStore((state) => state.game);
  const graftMode = useGameStore((state) => state.graftMode);
  if (graftMode) return <GraftBoard />;
  return (
    <div className="logbook-shell" data-simulation-clock="static" data-testid="captains-logbook">
      <LogbookHeader />
      {game.phase === "travel" ? (
        <TransitView site={narrativeSiteForLevel(game.campaign.levelId)} />
      ) : (
        <LogbookBody key={`${game.campaign.levelId}:${game.phase}`} game={game} />
      )}
      <VesselManual />
      <NoticeToast />
    </div>
  );
};
