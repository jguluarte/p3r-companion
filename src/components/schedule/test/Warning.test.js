import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Warning } from "@js/schedule/schedule.js";
import * as fixture from "@js/schedule/test/fixtures.js";

import WarningEntry from "@components/schedule/Warning.svelte";

afterEach(cleanup);

describe("a Warning's entry", () => {
  test("shows ⚠️ before its words", () => {
    const schedule = Warning.fromYAML(fixture.buyWeapons);

    render(WarningEntry, { props: { schedule } });

    const name = `⚠️ ${fixture.buyWeapons.text}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });
});
