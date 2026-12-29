import { expect } from "storybook/test";

import {
    FitsInside,
    IsAdjacent,
    IsHoverable,
    EdgeAlignBoth,
    HasNoOverflow,
    DoesNotOverlap,
    IsFullyVisible,
    StaysOnOneLine,
    DoesNotBreakWords,
} from "./layout-checks.js";

const createMatcher = (Check) => {
    return (...elements) => {
        const { failure } = new Check(...elements);

        return { pass: !failure, message: () => failure };
    };
};

// `expect(name).not.toOverlap(card)` fails when `toOverlap` passes
const createNegatedMatcher = (Check) => {
    return (...elements) => {
        const { failure } = new Check(...elements);

        return { pass: Boolean(failure), message: () => failure };
    };
};

expect.extend({
    toFitInside: createMatcher(FitsInside),
    toBeBeside: createMatcher(IsAdjacent),
    toBeHoverable: createMatcher(IsHoverable),
    toLineUpWith: createMatcher(EdgeAlignBoth),
    toFitOnOneLine: createMatcher(StaysOnOneLine),
    toBeFullyVisible: createMatcher(IsFullyVisible),

    toOverlap: createNegatedMatcher(DoesNotOverlap),
    toOverflow: createNegatedMatcher(HasNoOverflow),
    toWrapWords: createNegatedMatcher(DoesNotBreakWords),
});

export async function expectTextToFit(text, entry) {
    await expect(text).toFitInside(entry.element);
    await expect(text).toBeFullyVisible();
    await expect(text).not.toOverflow();
    await expect(text).not.toWrapWords();
}

export async function expectDiscreteBoundaries(...cells) {
    for (const [index, cell] of cells.entries()) {
        for (const nextCell of cells.slice(index + 1)) {
            await expect(cell).not.toOverlap(nextCell);
        }
    }
}
