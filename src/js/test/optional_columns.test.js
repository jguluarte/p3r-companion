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
    }

    disconnect() {
        FakeResizeObserver.observers.delete(this);
    }
}

class PersonaList {
    element = document.createElement("persona-list");

    constructor({ width, personas }) {
        this.width = width;
        personas.forEach((persona) => this.add(persona));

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

    add({ widths }) {
        const entry = document.createElement("persona");
        const isShown = ([column]) => !this.dropped.split(" ").includes(column);

        Object.defineProperty(entry, "offsetWidth", {
            get: () =>
                Object.entries(widths)
                    .filter(isShown)
                    .reduce((total, [, width]) => total + width, 0),
        });

        this.element.append(entry);

        return entry;
    }
}

const arsene = { widths: { name: 50, tags: 20, arcana: 20, affinities: 10 } };
const kaguya = { widths: { name: 90, tags: 20, arcana: 20, affinities: 10 } };

const optionalColumns = new OptionalColumns("tags", "arcana", "affinities");

let stopFitting;

function fitList({ width, personas }) {
    const list = new PersonaList({ width, personas });
    stopFitting = optionalColumns.dropToFit(list.element);

    return list;
}

beforeEach(() => vi.stubGlobal("ResizeObserver", FakeResizeObserver));

afterEach(() => stopFitting());
afterEach(() => vi.unstubAllGlobals());

describe("what a list drops to fit", () => {
    test("is nothing while every Persona fits", () => {
        const list = fitList({ width: 100, personas: [arsene] });

        expect(list.dropped).toBe("");
    });

    test("is the tags once a Persona is too wide", () => {
        const list = fitList({ width: 99, personas: [arsene] });

        expect(list.dropped).toBe("tags");
    });

    test("is the Arcana too while a Persona is still too wide", () => {
        const list = fitList({ width: 79, personas: [arsene] });

        expect(list.dropped).toBe("tags arcana");
    });

    test("is every optional column when a Persona never fits", () => {
        const list = fitList({ width: 40, personas: [arsene] });

        expect(list.dropped).toBe("tags arcana affinities");
    });

    test("goes by its widest Persona", () => {
        const list = fitList({ width: 100, personas: [arsene, kaguya] });

        expect(list.dropped).toBe("tags arcana");
    });
});

describe("a list that has dropped a column", () => {
    test("shows it again once the list is wide enough", () => {
        const list = fitList({ width: 79, personas: [arsene] });

        list.resizeTo(100);

        expect(list.dropped).toBe("");
    });

    test("shows it again once the Persona too wide for it leaves", async () => {
        const list = fitList({ width: 100, personas: [arsene] });
        const entry = list.add(kaguya);

        await vi.waitFor(() => expect(list.dropped).toBe("tags arcana"));

        entry.remove();

        await vi.waitFor(() => expect(list.dropped).toBe(""));
    });
});

test("a list that has left the page is not fitted again", () => {
    const list = fitList({ width: 100, personas: [arsene] });

    stopFitting();
    list.resizeTo(79);

    expect(list.dropped).toBe("");
});
