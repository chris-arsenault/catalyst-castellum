import type { Page } from "@playwright/test";
import { encodeGame } from "../../src/game/save";
import { createScenarioGame } from "../../src/game/simulation";
import { LEVEL_IDS, type LevelId } from "../../src/game/types";

export const loadSlot = async (page: Page, game: string, guidanceEnabled: boolean) => {
  await page.addInitScript(
    (slot) => {
      window.localStorage.setItem("catalyst-castellum:save:slot-1:v3", JSON.stringify(slot));
    },
    {
      version: 3,
      savedAt: Date.now(),
      game,
      dismissedGuideIds: [],
      guidanceEnabled,
      guideEvidence: {},
    }
  );
  await page.goto("./");
  await page.getByTestId("load-save-slot-1").click();
};

export const loadScenario = async (page: Page, level: LevelId) => {
  const previous = LEVEL_IDS.slice(0, LEVEL_IDS.indexOf(level));
  await loadSlot(page, encodeGame(createScenarioGame(level, previous)), false);
};
