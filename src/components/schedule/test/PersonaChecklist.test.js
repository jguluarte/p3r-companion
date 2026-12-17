import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { scheduleFromYAML } from "@js/schedule/schedule.js";
import * as raw from "@js/schedule/test/april.js";

import PersonaChecklist from "@components/schedule/PersonaChecklist.svelte";

afterEach(cleanup);

function renderChecklist(yaml) {
  render(PersonaChecklist, { props: { schedule: scheduleFromYAML(yaml) } });
}

describe("a Persona checklist's entry", () => {
  test("has its own checkbox, then one for each Persona", () => {
    renderChecklist(raw.haveThese);

    const checkboxes = [
      "persona Have these Personas (cards or fusion)",
      "Ara Mitama Lv 6",
      "Omoikane Lv 7",
      "Pixie Lv 2",
      "Forneus Lv 7",
    ].map((name) => screen.getByRole("checkbox", { name }));

    expect(screen.getAllByRole("checkbox")).toEqual(checkboxes);
  });
});
