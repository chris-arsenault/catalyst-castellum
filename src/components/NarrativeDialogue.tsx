import { MessageSquareText, Radio, UserRound } from "lucide-react";
import { useGamePresentation } from "../application/presentationContext";
import type { NarrativeSiteDefinition, NarrativeSpeakerId } from "../presentation/defaultGame";

export type NarrativeDialoguePhase = "briefing" | "debrief";

interface NarrativeDialogueProps {
  readonly phase: NarrativeDialoguePhase;
  readonly site: NarrativeSiteDefinition;
}

const speakerInitials = (name: string): string =>
  name
    .split(/\s+/u)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const SpeakerAvatar = ({ name, speakerId }: { name: string; speakerId: NarrativeSpeakerId }) => {
  const telemetry = speakerId === "rig_telemetry";
  const concealed = speakerId === "surveyor" || speakerId === "buyer";
  return (
    <div
      className={`dialogue-avatar speaker-${speakerId}${concealed ? " concealed" : ""}`}
      aria-label={name}
    >
      {telemetry ? <Radio /> : <UserRound />}
      <span>{concealed ? "••" : speakerInitials(name)}</span>
    </div>
  );
};

export const Conversation = ({
  site,
  phase,
}: {
  site: NarrativeSiteDefinition;
  phase: NarrativeDialoguePhase | "passage";
}) => {
  const { narrativeCopy } = useGamePresentation();
  const messages = site[`${phase}Dialogue`];
  return (
    <ol
      className="dialogue-feed"
      data-testid={phase === "passage" ? "passage-feed" : "dialogue-feed"}
    >
      {messages.map((line) => {
        const speaker = narrativeCopy.speaker({ id: line.speakerId });
        return (
          <li className="dialogue-message" key={`${line.speakerId}.${line.id}`}>
            <SpeakerAvatar name={speaker.name} speakerId={line.speakerId} />
            <div className="dialogue-message-body">
              <header>
                <strong>{speaker.name}</strong>
                <span>{speaker.role}</span>
              </header>
              <p>{narrativeCopy.dialogue(site, phase, line)}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
};

export const NarrativeDialogue = ({ site, phase }: NarrativeDialogueProps) => {
  const { translator } = useGamePresentation();
  return (
    <section className={`narrative-dialogue ${phase}`}>
      <header>
        <span>
          <MessageSquareText size={16} />
          {translator.text(
            phase === "briefing" ? "narrative.ui.briefing.channel" : "narrative.ui.debrief.channel"
          )}
        </span>
      </header>
      <Conversation site={site} phase={phase} />
    </section>
  );
};
