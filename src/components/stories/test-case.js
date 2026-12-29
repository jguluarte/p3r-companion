import { expect } from "storybook/test";

import "./layout-matchers.js";

export function domSearch(root, selector) {
    const element = root.querySelector(selector);

    if (!element) throw new Error(`Nothing matches "${selector}"`);

    return element;
}

export async function expectTextToFit(text, entry) {
    await expect(text).containedInside(entry.element);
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
