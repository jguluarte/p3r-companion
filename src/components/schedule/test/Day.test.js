import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Timeline } from "@js/schedule/timeline.js";
import * as fixture from "@js/schedule/test/fixtures.js";

import Day from "@components/schedule/Day.svelte";

afterEach(cleanup);

function renderDay(yaml) {
    const [day] = Timeline.fromYAML(yaml).days;

    render(Day, { props: { day } });
}

describe("a Day", () => {
    test("is headed by its date and weekday", () => {
        renderDay([fixture.april21]);

        expect(screen.getAllByText("4/21")).toHaveLength(1);
        expect(screen.getAllByText("Tue")).toHaveLength(1);
    });

    test("heads each time of day with its words", () => {
        renderDay([fixture.april21]);

        expect(screen.getAllByText("Afternoon")).toHaveLength(1);
        expect(screen.getAllByText("Dark Hour")).toHaveLength(1);
    });

    test("draws each entry, in order", () => {
        renderDay([fixture.april21]);

        const { stayAwake, reachFloor, reachLevel } = fixture;
        const checkboxes = [
            `${stayAwake.location.join(" ")} ${stayAwake.stat} ${stayAwake.text}`,
            `${reachFloor.location.join(" ")} ${reachFloor.text}`,
            `${reachLevel.location.join(" ")} ${reachLevel.text}`,
        ].map((name) => screen.getByRole("checkbox", { name }));

        expect(screen.getAllByRole("checkbox")).toEqual(checkboxes);
    });

    test("draws a Social Link event with its Arcana", () => {
        renderDay([fixture.april28]);

        const { arcana, text, rank, answers } = fixture.kazushi;
        const choices = answers.join(" ");
        const name = `${arcana} ${text} → ${arcana} ${rank} Answers: ${choices}`;

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });
});
