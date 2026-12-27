import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, render } from "@testing-library/svelte";

import { jackFrost } from "@js/persona/test/fixtures.js";

import PageName from "../PageName.svelte";
import { nameInHeader } from "../name-in-header.svelte.js";

const HEADER_HEIGHT = 60;

// where the page's name is, in pixels under the screen's top
const UNDER_HEADER = HEADER_HEIGHT - 1;
const IN_VIEW = HEADER_HEIGHT + 100;
const OFF_SCREEN = -100;

// A browser's observer of one element, the page's name. It reports whether
// the name is in view once it starts to watch, then each time that changes.
// The name is in view under the top edge the observer's rootMargin sets
class Observer {
    static watching;

    #report;
    #topEdge;
    #target;
    #wasIntersecting;

    constructor(report, { rootMargin }) {
        this.#report = report;
        this.#topEdge = -parseInt(rootMargin);

        Observer.watching = this;
    }

    observe(target) {
        this.#target = target;

        this.scrollNameTo(IN_VIEW);
    }

    disconnect() {
        this.#target = undefined;
    }

    scrollNameTo(top) {
        const isIntersecting = top >= this.#topEdge;
        const isUnchanged = isIntersecting === this.#wasIntersecting;

        if (!this.#target || isUnchanged) return;

        this.#wasIntersecting = isIntersecting;
        this.#report([{ target: this.#target, isIntersecting }]);
    }
}

const nextFrame = () => new Promise(requestAnimationFrame);

let leavePage;

beforeEach(async () => {
    const nameStyle = document.createElement("name").style;

    nameStyle.setProperty("--header-height", `${HEADER_HEIGHT}px`);

    vi.stubGlobal("getComputedStyle", () => nameStyle);
    vi.stubGlobal("IntersectionObserver", Observer);

    const props = { name: jackFrost.name };

    ({ unmount: leavePage } = render(PageName, { props }));

    await nextFrame();
});

afterEach(cleanup);
afterEach(() => vi.unstubAllGlobals());

describe("the name in the header", () => {
    test("is not shown while the page's own name is in view", () => {
        expect(nameInHeader.current).toBeUndefined();
    });

    test("is the page's name once that scrolls out of view", () => {
        Observer.watching.scrollNameTo(OFF_SCREEN);

        expect(nameInHeader.current).toBe(jackFrost.name);
    });

    test("goes once the page's name scrolls back into view", () => {
        Observer.watching.scrollNameTo(OFF_SCREEN);
        Observer.watching.scrollNameTo(IN_VIEW);

        expect(nameInHeader.current).toBeUndefined();
    });

    test("goes once the page is left", () => {
        Observer.watching.scrollNameTo(OFF_SCREEN);

        leavePage();

        expect(nameInHeader.current).toBeUndefined();
    });

    test("is the page's name while that is under the header", () => {
        Observer.watching.scrollNameTo(UNDER_HEADER);

        expect(nameInHeader.current).toBe(jackFrost.name);
    });
});
