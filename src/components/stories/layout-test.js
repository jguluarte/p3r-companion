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

export const fitsThisScreen = (Test) => matchMedia(Test.screen).matches;

export const createTextChecks = (text, { within }) => [
    new FitsInside(text, within),
    new HasNoOverflow(text),
    new IsFullyVisible(text),
    new DoesNotBreakWords(text),
];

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
