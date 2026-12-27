import { tick } from "svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, render } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { jackFrost, pixie } from "@js/persona/test/fixtures.js";
import { april21 } from "@js/schedule/test/fixtures.js";

import PageUnderHeader from "./PageUnderHeader.svelte";

const page = vi.hoisted(() => ({ route: { id: "/personas/[name]" } }));

vi.mock("$app/state", () => ({ page }));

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

        if (Number.isNaN(this.#topEdge)) throw new SyntaxError(rootMargin);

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

const { device } = window.happyDOM.settings;

let header, openPage, leavePage;

beforeEach(() => {
    vi.stubGlobal("IntersectionObserver", Observer);

    const offsetHeight = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get");
    offsetHeight.mockReturnValue(HEADER_HEIGHT);

    device.prefersReducedMotion = "reduce";

    const game = new Game({ schedule: april21.activities });
    const props = { game, name: jackFrost.name };

    const { container, rerender } = render(PageUnderHeader, { props });

    header = container.querySelector("app-header");
    openPage = (persona) => rerender({ name: persona.name });
    leavePage = () => rerender({ isPageOpen: false });
});

afterEach(cleanup);
afterEach(() => vi.unstubAllGlobals());
afterEach(() => vi.restoreAllMocks());
afterEach(() => (device.prefersReducedMotion = "no-preference"));

async function scrollNameTo(top) {
    Observer.watching.scrollNameTo(top);

    await tick();
}

const extraTitle = () => header.querySelector("extra-title");

describe("the extra title", () => {
    test("is not shown while the page's own name is in view", () => {
        expect(extraTitle()).toBeNull();
    });

    test("is the page's name once that scrolls out of view", async () => {
        await scrollNameTo(OFF_SCREEN);

        expect(extraTitle().textContent).toBe(jackFrost.name);
    });

    test("is not a second heading for a screen reader", async () => {
        await scrollNameTo(OFF_SCREEN);

        expect(extraTitle().getAttribute("aria-hidden")).toBe("true");
    });

    test("goes once the page's name scrolls back into view", async () => {
        await scrollNameTo(OFF_SCREEN);
        await scrollNameTo(IN_VIEW);

        expect(extraTitle()).toBeNull();
    });

    test("goes once the page is left", async () => {
        await scrollNameTo(OFF_SCREEN);

        await leavePage();

        expect(extraTitle()).toBeNull();
    });

    test("is the page's name while that is under the header", async () => {
        await scrollNameTo(UNDER_HEADER);

        expect(extraTitle().textContent).toBe(jackFrost.name);
    });

    test("is the new name once the page shows another Persona", async () => {
        await scrollNameTo(OFF_SCREEN);

        await openPage(pixie);

        expect(extraTitle().textContent).toBe(pixie.name);
    });
});
