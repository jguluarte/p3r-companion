import { HasNoOverflow } from "./layout-checks.js";

export function domSearch(root, selector) {
    const element = root.querySelector(selector);

    if (!element) throw new Error(`Nothing matches "${selector}"`);

    return element;
}

export const fitsThisScreen = (Layout) => matchMedia(Layout.screen).matches;

export class CheckedLayout {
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

export class ListLayout {
    constructor(entries) {
        this.document = document.documentElement;
        this.entries = entries;
    }

    get failures() {
        const { failure } = new HasNoOverflow(this.document);
        const entryFailures = this.entries.flatMap((entry) => entry.failures);

        return [failure, ...entryFailures].filter(Boolean);
    }
}
