import { describe, expect, test, vi } from "vitest";

import { Activities } from "@js/core/activities.js";
import {
    foolRank1,
    foolRank2,
    stayAwake,
    buyTakoyaki,
} from "@js/schedule/test/fixtures.js";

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

describe("a Social Bond's rank", () => {
    const rankUps = [foolRank1, foolRank2];

    test("is 0 before any of its rank-ups is completed", () => {
        const activities = new Activities([], vi.fn());

        expect(activities.bondRank(rankUps)).toBe(0);
    });

    test("is the highest rank completed", () => {
        const activities = new Activities([], vi.fn());

        activities.complete(foolRank1);
        activities.complete(foolRank2);

        expect(activities.bondRank(rankUps)).toBe(2);
    });

    test("reaches past a rank-up that isn't completed", () => {
        const activities = new Activities([], vi.fn());

        activities.complete(foolRank2);

        expect(activities.bondRank(rankUps)).toBe(2);
    });

    test("drops when its highest rank-up is uncompleted", () => {
        const activities = new Activities([], vi.fn());

        activities.complete(foolRank1);
        activities.complete(foolRank2);
        activities.uncomplete(foolRank2);

        expect(activities.bondRank(rankUps)).toBe(1);
    });
});
