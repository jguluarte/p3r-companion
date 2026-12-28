import { expect } from "storybook/test";

import {
    FitsInside,
    HasNoOverflow,
    IsFullyVisible,
    DoesNotBreakWords,
} from "./layout-checks.js";

export function domSearch(root, selector) {
    const element = root.querySelector(selector);

    if (!element) throw new Error(`Nothing matches "${selector}"`);

    return element;
}

export function domSearchAll(root, selector, { exactly }) {
    const elements = [...root.querySelectorAll(selector)];
    const { length } = elements;

    if (length !== exactly) {
        throw new Error(`Expected ${exactly} "${selector}", found ${length}`);
    }

    return elements;
}

export const fitsThisScreen = (Test) => matchMedia(Test.screen).matches;

export const createTextChecks = (text, { within }) => [
    new FitsInside(text, within),
    new HasNoOverflow(text),
    new IsFullyVisible(text),
    new DoesNotBreakWords(text),
];

export async function expectNoFailures(layoutTest) {
    await document.fonts.ready;

    await expect(layoutTest.failures).toEqual([]);
}

export class LayoutTest {
    #name;

    constructor({ name }) {
        this.#name = name;
    }

    get failures() {
        const failures = this.checks.map((check) => check.failure);

        return failures
            .filter(Boolean)
            .map((failure) => `${this.#name}: ${failure}`);
    }
}

export class ListTest {
    constructor(entries) {
        if (entries.length === 0) {
            throw new Error("The list has no entries to test");
        }

        this.document = document.documentElement;
        this.entries = entries;
    }

    get failures() {
        const { failure } = new HasNoOverflow(this.document);
        const entryFailures = this.entries.flatMap((entry) => entry.failures);

        return [failure, ...entryFailures].filter(Boolean);
    }
}
