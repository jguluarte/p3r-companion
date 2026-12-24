import { describe, expect, test, vi } from "vitest";

import { CompletedActivities } from "@js/core/completed-activities.js";
import { buyTakoyaki, stayAwake } from "@js/schedule/test/fixtures.js";

describe("the completed activities", () => {
    test("hold the activities completed in them", () => {
        const completed = new CompletedActivities([buyTakoyaki.id], vi.fn());

        expect(completed.isCompleted(buyTakoyaki)).toBe(true);
    });

    test("don't hold an activity that isn't completed", () => {
        const completed = new CompletedActivities([buyTakoyaki.id], vi.fn());

        expect(completed.isCompleted(stayAwake)).toBe(false);
    });

    test("hold an activity once it's completed", () => {
        const completed = new CompletedActivities([], vi.fn());

        completed.complete(buyTakoyaki);

        expect(completed.isCompleted(buyTakoyaki)).toBe(true);
    });

    test("let an activity go once it's uncompleted", () => {
        const completed = new CompletedActivities([buyTakoyaki.id], vi.fn());

        completed.uncomplete(buyTakoyaki);

        expect(completed.isCompleted(buyTakoyaki)).toBe(false);
    });

    test("are saved when an activity is completed", () => {
        const save = vi.fn();
        const completed = new CompletedActivities([], save);

        completed.complete(buyTakoyaki);

        expect(save).toHaveBeenCalledTimes(1);
    });

    test("are saved when an activity is uncompleted", () => {
        const save = vi.fn();
        const completed = new CompletedActivities([buyTakoyaki.id], save);

        completed.uncomplete(buyTakoyaki);

        expect(save).toHaveBeenCalledTimes(1);
    });
});
