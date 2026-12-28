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
