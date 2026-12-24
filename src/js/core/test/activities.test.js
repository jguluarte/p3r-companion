import { describe, expect, test, vi } from "vitest";

import { Activities } from "@js/core/activities.js";
import { buyTakoyaki, stayAwake } from "@js/schedule/test/fixtures.js";

describe("the activities", () => {
    test("hold an activity they're given as completed", () => {
        const activities = new Activities([buyTakoyaki.id], vi.fn());

        expect(activities.isCompleted(buyTakoyaki)).toBe(true);
    });

    test("don't hold an activity that isn't completed", () => {
        const activities = new Activities([buyTakoyaki.id], vi.fn());

        expect(activities.isCompleted(stayAwake)).toBe(false);
    });

    test("hold an activity once it's completed", () => {
        const activities = new Activities([], vi.fn());

        activities.complete(buyTakoyaki);

        expect(activities.isCompleted(buyTakoyaki)).toBe(true);
    });

    test("let an activity go once it's uncompleted", () => {
        const activities = new Activities([buyTakoyaki.id], vi.fn());

        activities.uncomplete(buyTakoyaki);

        expect(activities.isCompleted(buyTakoyaki)).toBe(false);
    });

    test("are saved when an activity is completed", () => {
        const save = vi.fn();
        const activities = new Activities([], save);

        activities.complete(buyTakoyaki);

        expect(save).toHaveBeenCalledTimes(1);
    });

    test("are saved when an activity is uncompleted", () => {
        const save = vi.fn();
        const activities = new Activities([buyTakoyaki.id], save);

        activities.uncomplete(buyTakoyaki);

        expect(save).toHaveBeenCalledTimes(1);
    });
});
