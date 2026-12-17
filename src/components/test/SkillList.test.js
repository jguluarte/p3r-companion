import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Persona } from "@js/persona/persona.js";
import * as raw from "@js/persona/test/personas.js";

import SkillList from "@components/SkillList.svelte";

afterEach(cleanup);

function renderList(persona) {
  render(SkillList, { props: { persona: Persona.fromYAML(persona) } });

  return screen.getAllByRole("listitem");
}

const whenOf = (row) => row.firstElementChild.textContent;

describe("a Persona's skill list", () => {
  test("says when it learns each skill, then names its Theurgy", () => {
    const rows = renderList(raw.jackFrost);

    expect(rows.map(whenOf)).toEqual(["Innate", "Lv 10", "Theurgy"]);
  });

  test("has no Theurgy row for a Persona without one", () => {
    const rows = renderList(raw.pixie);

    expect(rows.map(whenOf)).toEqual(["Innate", "Lv 4"]);
  });

  test("says what each skill costs and does", () => {
    const [bufu] = renderList(raw.jackFrost);

    const effect = "Weak Ice damage to one foe, 15% chance of Freeze";

    expect(bufu.textContent).toContain(`4 SP · ${effect}`);
  });

  test("marks a skill fusion never passes on", () => {
    const [bufu, , jackBrothers] = renderList(raw.jackFrost);

    expect(bufu.textContent).not.toContain("Not passed on");
    expect(jackBrothers.textContent).toContain("Not passed on");
  });

  test("says when the sources don't give a skill's effect", () => {
    const skills = [{ skill: "Vidyaraja's Blessing", level: 2 }];

    const [blessing] = renderList({ ...raw.pixie, skills });

    expect(blessing.textContent).toContain("Not in the sources");
  });
});
