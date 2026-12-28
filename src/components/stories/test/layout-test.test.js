import { describe, expect, test } from "vitest";

import { ListTest } from "../layout-test.js";

describe("a list's layout test", () => {
    test("a list with no entries is an error", () => {
        const createEmptyList = () => new ListTest([]);

        expect(createEmptyList).toThrow("The list has no entries to test");
    });
});
