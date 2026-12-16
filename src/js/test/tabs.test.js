import { describe, expect, test } from "vitest";

import { Tab, DisabledTab, Tabs } from "@js/tabs.js";

const schedule = new Tab("schedule", "Schedule");
const social = new DisabledTab("social", "Social");
const personas = new Tab("personas", "Personas");

const tabs = new Tabs([schedule, social, personas]);

describe("the tab an address shows", () => {
  test("a tab's own address shows it", () => {
    expect(tabs.at("personas")).toBe(personas);
  });

  test("no address shows the first tab", () => {
    expect(tabs.at("")).toBe(schedule);
  });

  test("a disabled tab's address shows the first tab", () => {
    expect(tabs.at("social")).toBe(schedule);
  });

  test("an unknown address shows the first tab", () => {
    expect(tabs.at("sources")).toBe(schedule);
  });
});
