export function domSearch(root, selector) {
    const element = root.querySelector(selector);

    if (!element) throw new Error(`Nothing matches "${selector}"`);

    return element;
}

export const fitsThisScreen = (Layout) => matchMedia(Layout.screen).matches;

export class PersonaLayout {
    #persona;

    constructor(persona) {
        this.#persona = persona;
    }

    get failures() {
        const { name } = this.#persona;
        const failures = this.checks.map((check) => check.failure);

        return failures.filter(Boolean).map((failure) => `${name}: ${failure}`);
    }
}
