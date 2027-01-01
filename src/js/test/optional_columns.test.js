import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { OptionalColumns } from "@js/optional_columns.js";

class FakeResizeObserver {
    static observers = new Set();

    static resize() {
        FakeResizeObserver.observers.forEach((observer) => observer.report());
    }

    constructor(report) {
        this.report = report;
    }

    observe() {
        FakeResizeObserver.observers.add(this);
        this.report();
    }

    disconnect() {
        FakeResizeObserver.observers.delete(this);
    }
}

class Menu {
    element = document.createElement("menu");

    constructor({ width, dishes }) {
        this.width = width;
        dishes.forEach((dish) => this.add(dish));

        Object.defineProperty(this.element, "clientWidth", {
            get: () => this.width,
        });
    }

    get dropped() {
        return this.element.dataset.droppedColumns;
    }

    resizeTo(width) {
        this.width = width;
        FakeResizeObserver.resize();
    }

    add({ name, ...columns }) {
        const dish = document.createElement("dish");
        const isShown = ([column]) => !this.dropped.split(" ").includes(column);

        Object.defineProperty(dish, "offsetWidth", {
            get: () =>
                Object.entries(columns)
                    .filter(isShown)
                    .reduce((total, [, width]) => total + width, name),
        });

        this.element.append(dish);

        return dish;
    }
}

const soup = { name: 50, photo: 20, note: 20, price: 10 };
const lasagna = { name: 90, photo: 20, note: 20, price: 10 };

const optionalColumns = new OptionalColumns("photo", "note", "price");

let stopFitting;

function fitMenu({ width, dishes }) {
    const menu = new Menu({ width, dishes });
    stopFitting = optionalColumns.dropToFit(menu.element);

    return menu;
}

beforeEach(() => vi.stubGlobal("ResizeObserver", FakeResizeObserver));

afterEach(() => stopFitting());
afterEach(() => vi.unstubAllGlobals());

describe("what a list drops to fit", () => {
    test("is nothing while every entry fits", () => {
        const menu = fitMenu({ width: 100, dishes: [soup] });

        expect(menu.dropped).toBe("");
    });

    test("is the first column once an entry is too wide", () => {
        const menu = fitMenu({ width: 99, dishes: [soup] });

        expect(menu.dropped).toBe("photo");
    });

    test("is the next column too while an entry is still too wide", () => {
        const menu = fitMenu({ width: 79, dishes: [soup] });

        expect(menu.dropped).toBe("photo note");
    });

    test("is every optional column when an entry never fits", () => {
        const menu = fitMenu({ width: 40, dishes: [soup] });

        expect(menu.dropped).toBe("photo note price");
    });

    test("goes by its widest entry", () => {
        const menu = fitMenu({ width: 100, dishes: [soup, lasagna] });

        expect(menu.dropped).toBe("photo note");
    });
});

describe("a list that has dropped a column", () => {
    test("shows it again once the list is wide enough", () => {
        const menu = fitMenu({ width: 79, dishes: [soup] });

        menu.resizeTo(100);

        expect(menu.dropped).toBe("");
    });

    test("shows it again once the entry too wide for it leaves", async () => {
        const menu = fitMenu({ width: 100, dishes: [soup] });
        const dish = menu.add(lasagna);

        await vi.waitFor(() => expect(menu.dropped).toBe("photo note"));

        dish.remove();

        await vi.waitFor(() => expect(menu.dropped).toBe(""));
    });
});

test("a list that has left the page is not fitted again", () => {
    const menu = fitMenu({ width: 100, dishes: [soup] });

    stopFitting();
    menu.resizeTo(79);

    expect(menu.dropped).toBe("");
});
