import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, render } from "@testing-library/svelte";

import { jackFrost } from "@js/persona/test/fixtures.js";

import PageName from "../PageName.svelte";
import { nameInHeader } from "../name-in-header.svelte.js";

const IN_VIEW = 100;
const OFF_SCREEN = -100;

class Observer {
    static watching;

    #report;
    #target;
    #wasIntersecting;

    constructor(report) {
        this.#report = report;

        Observer.watching = this;
    }

    observe(target) {
        this.#target = target;

        this.scrollEdgeTo(IN_VIEW);
    }

    disconnect() {
        this.#target = undefined;
    }

    scrollEdgeTo(top) {
        const isIntersecting = top >= 0;
        const isUnchanged = isIntersecting === this.#wasIntersecting;

        if (!this.#target || isUnchanged) return;

        this.#wasIntersecting = isIntersecting;
        this.#report([{ target: this.#target, isIntersecting }]);
    }
}

let leavePage;

beforeEach(() => {
    vi.stubGlobal("IntersectionObserver", Observer);

    const props = { name: jackFrost.name };

    ({ unmount: leavePage } = render(PageName, { props }));
});

afterEach(cleanup);
afterEach(() => vi.unstubAllGlobals());

describe("the name in the header", () => {
    test("is not shown while the page's own name is in view", () => {
        expect(nameInHeader.current).toBeUndefined();
    });

    test("is the page's name once that scrolls out of view", () => {
        Observer.watching.scrollEdgeTo(OFF_SCREEN);

        expect(nameInHeader.current).toBe(jackFrost.name);
    });

    test("goes once the page's name scrolls back into view", () => {
        Observer.watching.scrollEdgeTo(OFF_SCREEN);
        Observer.watching.scrollEdgeTo(IN_VIEW);

        expect(nameInHeader.current).toBeUndefined();
    });

    test("goes once the page is left", () => {
        Observer.watching.scrollEdgeTo(OFF_SCREEN);

        leavePage();

        expect(nameInHeader.current).toBeUndefined();
    });
});
