/** @vitest-environment jsdom */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { GamePresentationProvider } from "../application/GamePresentationProvider";
import { NARRATIVE_SITES_BY_ID } from "../presentation/defaultGame";
import { DEFAULT_GAME_PRESENTATION } from "../presentation/services";
import { Passage } from "./logbook/Passage";
import { NarrativeDialogue } from "./NarrativeDialogue";

afterEach(cleanup);

describe("narrative dialogue", () => {
  it("shows all speakers before the player takes a contract", () => {
    render(
      <GamePresentationProvider presentation={DEFAULT_GAME_PRESENTATION}>
        <NarrativeDialogue phase="briefing" site={NARRATIVE_SITES_BY_ID.claim_8_delta} />
      </GamePresentationProvider>
    );

    expect(screen.getByText("Kit Bell")).toBeTruthy();
    expect(screen.getByText(/three hundred miles from the sea/)).toBeTruthy();
    expect(screen.getByText("Dot Pike")).toBeTruthy();
    expect(screen.getByText("Kit Bell")).toBeTruthy();
    expect(screen.getByText("Clem Reed")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
  });

  it("keeps the complete after-action transcript visible beside the intermission controls", () => {
    render(
      <GamePresentationProvider presentation={DEFAULT_GAME_PRESENTATION}>
        <NarrativeDialogue phase="debrief" site={NARRATIVE_SITES_BY_ID.claim_8_delta} />
      </GamePresentationProvider>
    );

    expect(screen.getByText(/blue arch sticking out of the schoolyard/)).toBeTruthy();
    expect(screen.getByText(/All twenty-six kids safe/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
  });

  it("shows the cost of launching in one illustrated, rereadable scene", () => {
    render(
      <GamePresentationProvider presentation={DEFAULT_GAME_PRESENTATION}>
        <Passage site={NARRATIVE_SITES_BY_ID.lane_six} />
      </GamePresentationProvider>
    );
    expect(screen.getByRole("img", { name: /red hat blows/ })).toBeTruthy();
    expect(
      screen.getAllByRole("listitem").map((row) => row.querySelector("strong")?.textContent)
    ).toEqual(["Dot Pike", "Asa Price", "Ada Spring"]);
    expect(screen.getByText(/cut them off/)).toBeTruthy();
    expect(screen.getByText(/promised him/)).toBeTruthy();
    expect(screen.getByText(/take your watch/)).toBeTruthy();
  });
});
