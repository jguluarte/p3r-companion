import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Activity } from "@js/schedule/schedule.js";
import * as fixture from "@js/schedule/test/fixtures.js";

import ActivityEntry from "@components/schedule/Activity.svelte";

afterEach(cleanup);

function renderActivity(yaml) {
  render(ActivityEntry, { props: { activity: Activity.fromYAML(yaml) } });
}

describe("an Activity's entry", () => {
  test("shows its type, then its words", () => {
    renderActivity(fixture.sellMaterials);

    const { type, text } = fixture.sellMaterials;
    const name = `${type} ${text}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("with no type shows where it's done, then its words", () => {
    renderActivity(fixture.buyTakoyaki);

    const { location, text } = fixture.buyTakoyaki;
    const name = `${location.join(" ")} ${text}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("for a warning shows ⚠️ before its words", () => {
    renderActivity(fixture.buyWeapons);

    const name = `⚠️ ${fixture.buyWeapons.text}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("for a stat shows the stat, and the rank it raises it to", () => {
    renderActivity(fixture.wildDuckBurger);

    const { location, stat, text, rank } = fixture.wildDuckBurger;
    const name = `${location.join(" ")} ${stat} ${text} → ${stat} ${rank}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("shows where it's done before the stat it raises", () => {
    renderActivity(fixture.youreTheAnswer);

    const { location, stat, text } = fixture.youreTheAnswer;
    const name = `${location.join(" ")} ${stat} ${text}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("shows each place of where it's done, widest first", () => {
    renderActivity(fixture.buyMadBull);

    const { location, text } = fixture.buyMadBull;
    const name = `${location.join(" ")} ${text}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("for a forced event starts with Story", () => {
    renderActivity(fixture.storyBattle);

    const { location, text } = fixture.storyBattle;
    const name = `Story ${location.join(" ")} ${text}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("carries its stat for the stylesheet to colour", () => {
    renderActivity(fixture.stayAwake);

    const entry = screen.getByRole("checkbox").closest("activity");

    expect(entry.dataset.stat).toBe(fixture.stayAwake.stat);
  });

  test("carries its type for the stylesheet to colour", () => {
    renderActivity(fixture.sellMaterials);

    const entry = screen.getByRole("checkbox").closest("activity");

    expect(entry.dataset.type).toBe(fixture.sellMaterials.type);
  });
});

describe("an Activity's tags", () => {
  test("carry each place for the stylesheet to colour", () => {
    renderActivity(fixture.buyMadBull);

    const { location } = fixture.buyMadBull;
    const names = location.map((place) => screen.getByText(place).dataset.name);

    expect(names).toEqual(location);
  });
});

describe("a Social Link event's entry", () => {
  test("shows its Arcana, its words and the rank it raises", () => {
    renderActivity(fixture.joinTrackTeam);

    const { arcana, text, rank } = fixture.joinTrackTeam;
    const name = `${arcana} ${text} → ${arcana} ${rank}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("with no rank shows its place, its Arcana and its words", () => {
    renderActivity(fixture.goIntoBookworms);

    const { arcana, location, text } = fixture.goIntoBookworms;
    const name = `${location.join(" ")} ${arcana} ${text}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("shows its answers after the rank it raises", () => {
    renderActivity(fixture.kazushi);

    const { arcana, text, rank, answers } = fixture.kazushi;
    const choices = answers.join(" ");
    const name = `${arcana} ${text} → ${arcana} ${rank} Answers: ${choices}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("with no rank shows its answers after its words", () => {
    renderActivity(fixture.yukoEvent);

    const { arcana, text, answers } = fixture.yukoEvent;
    const choices = answers.join(" ");
    const name = `${arcana} ${text} Answers: ${choices}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("shows where it's done before its Arcana", () => {
    renderActivity(fixture.joinStudentCouncil);

    const { arcana, location, text, rank } = fixture.joinStudentCouncil;
    const places = location.join(" ");
    const name = `${places} ${arcana} ${text} → ${arcana} ${rank}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("for a forced event starts with Story", () => {
    renderActivity(fixture.storyEvent);

    const { arcana, text, rank } = fixture.storyEvent;
    const name = `Story ${arcana} ${text} → ${arcana} ${rank}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("holds each answer on its own, apart from its words", () => {
    renderActivity(fixture.oldCouple);

    expect(screen.getAllByText("Answers:")).toHaveLength(1);
    expect(screen.getAllByText("1")).toHaveLength(2);
    expect(screen.getAllByText("Any")).toHaveLength(3);
  });

  test("carries its Arcana for the stylesheet to colour", () => {
    renderActivity(fixture.kazushi);

    const entry = screen.getByRole("checkbox").closest("activity");

    expect(entry.dataset.arcana).toBe(fixture.kazushi.arcana);
  });
});
