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
    EdgeAlignRight,
    IsFullyVisible,
    StaysOnOneLine,
    DoesNotBreakWords,
    MatchesLineHeight,
    EdgeAlignLeftWhenWrapped,
    AlignsBaselinesWhenAdjacent,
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
    toAlignRightWith: createMatcher(EdgeAlignRight),
    toFitOnOneLine: createMatcher(StaysOnOneLine),
    toBeFullyVisible: createMatcher(IsFullyVisible),
    toBeDiscreteFrom: createMatcher(DoesNotOverlap),
    toBeAsTallAsOneLineOf: createMatcher(MatchesLineHeight),
    toShareBaselineWith: createMatcher(AlignsBaselinesWhenAdjacent),
    toAlignLeftWhenWrapped: createMatcher(EdgeAlignLeftWhenWrapped),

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
            await expect(cell).toBeDiscreteFrom(nextCell);
        }
    }
}

export class TestCase {
    static get tests() {
        const { tests: inherited = [] } = Object.getPrototypeOf(this);
        const methods = Object.getOwnPropertyNames(this.prototype);
        const own = methods.filter((name) => name.startsWith("test_"));

        return new Set([...inherited, ...own]);
    }

    constructor({ canvasElement, step }) {
        this.canvasElement = canvasElement;
        this.step = step;
    }

    async run() {
        await this.setupClass();

        for (const name of this.constructor.tests) {
            await this.setup();
            await this.step(name, () => this[name]());
            await this.teardown();
        }

        await this.teardownClass();
    }

    async subTest(name, test) {
        await this.step(name, test);
    }

    async setupClass() {}
    async setup() {}
    async teardown() {}
    async teardownClass() {}
}

export const storyTest = (testCase) => (story) => new testCase(story).run();
export const viewportFor = (value) => ({ viewport: { value } });
