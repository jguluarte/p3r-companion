import { expect } from "storybook/test";

import {
    IsBelow,
    FitsInside,
    IsAdjacent,
    IsCentered,
    IsHoverable,
    EdgeAlignBoth,
    HasNoOverflow,
    MatchesHeight,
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

// `expect(name).not.toOverflow()` fails when `toOverflow` passes
const createNegatedMatcher = (Check) => {
    return (...elements) => {
        const { failure } = new Check(...elements);

        return { pass: Boolean(failure), message: () => failure };
    };
};

expect.extend({
    toBeBelow: createMatcher(IsBelow),
    toFitInside: createMatcher(FitsInside),
    toBeBeside: createMatcher(IsAdjacent),
    toBeCenteredIn: createMatcher(IsCentered),
    toBeHoverable: createMatcher(IsHoverable),
    toBeAsTallAs: createMatcher(MatchesHeight),
    toLineUpWith: createMatcher(EdgeAlignBoth),
    toFitOnOneLine: createMatcher(StaysOnOneLine),
    toBeFullyVisible: createMatcher(IsFullyVisible),
    toBeSeparateFrom: createMatcher(DoesNotOverlap),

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
            await expect(cell).toBeSeparateFrom(nextCell);
        }
    }
}
