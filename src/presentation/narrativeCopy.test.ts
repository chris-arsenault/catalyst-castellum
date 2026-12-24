import { describe, expect, it } from "vitest";
import { NARRATIVE_ACTS, NARRATIVE_SITES } from "../game/content/narrativeCampaign";
import { TEST_LOCALE } from "../localization/locales/test";
import { createTranslator } from "../localization/translator";
import { createNarrativeCopy, DEFAULT_NARRATIVE_COPY } from "./narrativeCopy";

describe("narrative copy", () => {
  const copy = createNarrativeCopy(createTranslator(TEST_LOCALE));

  it("localizes every act, site, speaker, and dialogue line", () => {
    for (const act of Object.values(NARRATIVE_ACTS)) {
      expect(copy.act(act).name).toMatch(/^⟦.+⟧$/);
      expect(copy.act(act).summary).toMatch(/^⟦.+⟧$/);
      expect(copy.act(act).introduction).toHaveLength(2);
      expect(copy.act(act).introduction.every((paragraph) => /^⟦.+⟧$/u.test(paragraph))).toBe(true);
    }

    for (const site of NARRATIVE_SITES) {
      expect(copy.site(site).briefing).toMatch(/^⟦.+⟧$/);
      for (let stroke = 1; stroke <= 4; stroke++)
        expect(copy.stroke(site, stroke)).toMatch(/^⟦.+⟧$/);
      expect(copy.record(site).label).toMatch(/^⟦.+⟧$/);
      expect(copy.record(site).body).toMatch(/^⟦.+⟧$/);
      expect(copy.passage(site).title).toMatch(/^⟦.+⟧$/);
      expect(copy.passage(site).image).toMatch(/^⟦.+⟧$/);
      expect(site.passageDialogue).toHaveLength(3);
      for (const phase of ["briefing", "debrief", "passage"] as const) {
        const lines = site[`${phase}Dialogue`];
        for (const line of lines) {
          expect(copy.speaker({ id: line.speakerId }).name).toMatch(/^⟦.+⟧$/);
          expect(copy.dialogue(site, phase, line)).toMatch(/^⟦.+⟧$/);
        }
      }
    }
  });

  it("keeps anonymous and revealed callers as distinct speaker identities", () => {
    expect(copy.speaker({ id: "surveyor" }).name).toBe("⟦The Surveyor⟧");
    expect(copy.speaker({ id: "vela_norr" }).name).toBe("⟦Nell Flint⟧");
    expect(copy.speaker({ id: "buyer" }).name).toBe("⟦The Collector⟧");
    expect(copy.speaker({ id: "daro_venn" }).name).toBe("⟦Asa Price⟧");
  });
});

describe("County Water Board route", () => {
  const copy = DEFAULT_NARRATIVE_COPY;
  const calls = NARRATIVE_SITES.flatMap((site) =>
    (["briefing", "debrief"] as const).map((phase) => {
      const lines = site[`${phase}Dialogue`];
      return {
        speakers: lines.map((line) => copy.speaker({ id: line.speakerId }).name),
        text: lines.map((line) => copy.dialogue(site, phase, line)).join(" "),
      };
    })
  );

  it.each([
    ["The Surveyor", "Nell Flint", 5],
    ["The Collector", "Asa Price", 6],
  ] as const)("introduces %s as %s only at the end of town %i", (alias, name, town) => {
    const reveal = town * 2 - 1;
    expect(calls.slice(0, reveal).some((call) => call.speakers.includes(alias))).toBe(true);
    expect(calls.findIndex((call) => call.text.includes(name))).toBe(reveal);
    expect(calls.findIndex((call) => call.speakers.includes(name))).toBe(reveal + 1);
    expect(calls.slice(reveal + 1).some((call) => call.speakers.includes(alias))).toBe(false);
  });

  it("keeps the new crossings on the correct side of each reveal", () => {
    for (const site of NARRATIVE_SITES) {
      const scene = copy.passage(site);
      const script = [
        copy.record(site).body,
        copy.record(site).label,
        scene.title,
        scene.image,
        ...site.passageDialogue.flatMap((line) => [
          copy.speaker({ id: line.speakerId }).name,
          copy.dialogue(site, "passage", line),
        ]),
      ].join(" ");
      if (site.order < 6) expect(script).not.toContain("Nell");
      if (site.order < 7) expect(script).not.toContain("Asa");
      if (site.order < 9) expect(script).not.toMatch(/Long Yard|Pip Moss|Jo Rusk/);
      if (site.order < 11) expect(script).not.toContain("Ada Spring");
    }
  });

  it("keeps the rescue, pilot and launch in order", () => {
    expect(calls.findIndex((call) => call.text.includes("Long Yard"))).toBe(17);
    expect(calls.findIndex((call) => call.text.includes("pilot boat"))).toBe(19);
    expect(calls[15]?.text).toContain("whale inside the wave");
    expect(calls[22]?.text).toContain("Our Core");
    expect(calls.at(-1)?.text).toContain("All six axles gone");
    const final = NARRATIVE_SITES.at(-1)!;
    expect(copy.dialogue(final, "passage", final.passageDialogue[2]!)).toContain("let his fish go");
  });
});
