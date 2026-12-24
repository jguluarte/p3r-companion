import { describe, expect, test, vi } from "vitest";

import { Schedule } from "@js/core/schedule.js";
import { buyTakoyaki, stayAwake } from "@js/schedule/test/fixtures.js";

describe("the schedule", () => {
    test("holds the activities completed in it", () => {
        const schedule = new Schedule([buyTakoyaki.id], vi.fn());

        expect(schedule.isCompleted(buyTakoyaki)).toBe(true);
    });

    test("doesn't hold an activity that isn't completed", () => {
        const schedule = new Schedule([buyTakoyaki.id], vi.fn());

        expect(schedule.isCompleted(stayAwake)).toBe(false);
    });

    test("holds an activity once it's completed", () => {
        const schedule = new Schedule([], vi.fn());

        schedule.complete(buyTakoyaki);

        expect(schedule.isCompleted(buyTakoyaki)).toBe(true);
    });

    test("lets an activity go once it's uncompleted", () => {
        const schedule = new Schedule([buyTakoyaki.id], vi.fn());

        schedule.uncomplete(buyTakoyaki);

        expect(schedule.isCompleted(buyTakoyaki)).toBe(false);
    });

    test("is saved when an activity is completed", () => {
        const save = vi.fn();
        const schedule = new Schedule([], save);

        schedule.complete(buyTakoyaki);

        expect(save).toHaveBeenCalledTimes(1);
    });

    test("is saved when an activity is uncompleted", () => {
        const save = vi.fn();
        const schedule = new Schedule([buyTakoyaki.id], save);

        schedule.uncomplete(buyTakoyaki);

        expect(save).toHaveBeenCalledTimes(1);
    });
});
