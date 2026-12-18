import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { SocialLinkEvent } from "@js/schedule/schedule.js";
import * as fixture from "@js/schedule/test/fixtures.js";

import SocialLinkEventEntry from "@components/schedule/SocialLinkEvent.svelte";

afterEach(cleanup);

function renderEvent(yaml) {
  const event = SocialLinkEvent.fromYAML(yaml);

  render(SocialLinkEventEntry, { props: { event } });
}

describe("a Social Link event's entry", () => {
  test("shows its Arcana, its words and the rank it raises", () => {
    renderEvent(fixture.joinTrackTeam);

    const { arcana, text, rank } = fixture.joinTrackTeam;
    const name = `${arcana} ${text} → ${arcana} ${rank}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("with no rank shows its Arcana, its place and its words", () => {
    renderEvent(fixture.goIntoBookworms);

    const { arcana, location, text } = fixture.goIntoBookworms;
    const name = `${arcana} ${location.join(" ")} ${text}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("shows its picks after the rank it raises", () => {
    renderEvent(fixture.kazushi);

    const { arcana, text, rank, picks } = fixture.kazushi;
    const name = `${arcana} ${text} → ${arcana} ${rank} ${picks.join(", ")}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("with no rank shows its picks after its words", () => {
    renderEvent(fixture.yukoEvent);

    const { arcana, text, picks } = fixture.yukoEvent;
    const name = `${arcana} ${text} ${picks.join(", ")}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("shows where it's done after its Arcana", () => {
    renderEvent(fixture.joinStudentCouncil);

    const { arcana, location, text, rank } = fixture.joinStudentCouncil;
    const places = location.join(" ");
    const name = `${arcana} ${places} ${text} → ${arcana} ${rank}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("for a forced event starts with Story", () => {
    renderEvent(fixture.storyEvent);

    const { arcana, text, rank } = fixture.storyEvent;
    const name = `Story ${arcana} ${text} → ${arcana} ${rank}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("holds its picks on their own, apart from its words", () => {
    renderEvent(fixture.oldCouple);

    const picks = fixture.oldCouple.picks.join(", ");

    expect(screen.getAllByText(picks)).toHaveLength(1);
  });

  test("carries its Arcana for the stylesheet to colour", () => {
    renderEvent(fixture.kazushi);

    const entry = screen.getByRole("checkbox").closest("social-link-event");

    expect(entry.dataset.arcana).toBe(fixture.kazushi.arcana);
  });
});
