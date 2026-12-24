import { ArrowRight, Paperclip } from "lucide-react";
import { useCallback, useRef } from "react";
import { useGamePresentation } from "../../application/presentationContext";
import { useGameStore } from "../../application/store";
import { narrativeSiteAfter, type NarrativeSiteDefinition } from "../../presentation/defaultGame";
import { Conversation } from "../NarrativeDialogue";

type PassageProps = { site: NarrativeSiteDefinition };

export const TownRecord = ({ site }: PassageProps) => {
  const { narrativeCopy } = useGamePresentation();
  const record = narrativeCopy.record(site);
  return (
    <details className="town-record">
      <summary>
        <Paperclip size={16} />
        {record.label}
      </summary>
      <p>{record.body}</p>
    </details>
  );
};

export const Passage = ({ site }: PassageProps) => {
  const { narrativeCopy, translator } = useGamePresentation();
  const scene = narrativeCopy.passage(site);
  const next = narrativeSiteAfter(site);
  return (
    <article className="passage" data-testid={`passage-${site.id}`}>
      <div role="img" className={`passage-print plate-${site.order}`} aria-label={scene.image} />
      <header>
        <span>
          {next
            ? translator.text("narrative.ui.passage.after", { site: narrativeCopy.site(site).name })
            : translator.text("narrative.ui.passage.home")}
        </span>
        <h2>{scene.title}</h2>
      </header>
      <Conversation site={site} phase="passage" />
    </article>
  );
};

export const TransitView = ({ site }: PassageProps) => {
  const { narrativeCopy, translator } = useGamePresentation();
  const dispatch = useGameStore((state) => state.dispatch);
  const next = narrativeSiteAfter(site);
  const docked = useRef(false);
  const dock = useCallback(() => {
    if (docked.current) return;
    docked.current = true;
    dispatch({ type: "dock_at_site" });
  }, [dispatch]);
  return (
    <main className="logbook-transit" data-testid="travel-intermission">
      <Passage site={site} />
      {next && (
        <footer>
          <button
            type="button"
            className="logbook-primary-action"
            onClick={dock}
            data-testid="arrive-at-town"
          >
            {translator.text("narrative.ui.passage.arrive", {
              site: narrativeCopy.site(next).name,
            })}{" "}
            <ArrowRight size={18} />
          </button>
        </footer>
      )}
    </main>
  );
};
