import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import { scheduleFromYAML } from "@js/schedule/schedule.js";
import * as raw from "@js/schedule/test/april.js";

import { gameContext } from "@components/test/game-context.js";
import SocialLinkEvent from "@components/schedule/SocialLinkEvent.svelte";

afterEach(cleanup);

function renderEvent(yaml) {
  const schedule = scheduleFromYAML(yaml);
  const game = Game.newGame(new Timeline([schedule]));

  render(SocialLinkEvent, { props: { schedule }, context: gameContext(game) });
}

describe("a Social Link event's entry", () => {
  test("puts the answers to pick after the rank, out of its words", () => {
    renderEvent(raw.kazushi);

    const name = "Chariot Kazushi → Chariot 2 (2, Any, Any)";

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("with no rank shows its Arcana and words alone", () => {
    renderEvent(raw.bookworms);

    const name = "Hierophant Go into Bookworms, Strip Mall";

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });
});
