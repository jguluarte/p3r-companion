import { RESISTIBLE_ELEMENT } from "@constants";
import { narrowerThan, widerThan } from "@js/widths.js";
import {
    FitsInside,
    IsAdjacent,
    IsHoverable,
    EdgeAlignBoth,
    HasNoOverflow,
    DoesNotOverlap,
    StaysOnOneLine,
} from "@components/stories/layout-checks.js";
import {
    domSearch,
    LayoutTest,
    fitsThisScreen,
    createTextChecks,
} from "@components/stories/layout-test.js";

class PersonaTest extends LayoutTest {
    constructor(entry) {
        const name = domSearch(entry, "name");

        super({ name: name.textContent });

        this.document = document.documentElement;
        this.entry = entry;
        this.list = entry.parentElement;

        this.name = name;
        this.card = domSearch(entry, "compendium-card");
        this.affinities = domSearch(entry, "elemental-affinities");

        // only a DLC Persona has one
        this.tag = entry.querySelector("tag.dlc");
    }

    get checks() {
        const tagChecks = this.tag ? this.tagChecks : [];

        return [
            new HasNoOverflow(this.document),
            new FitsInside(this.entry, this.list),

            ...createTextChecks(this.name, { within: this.entry }),

            new DoesNotOverlap(this.card, this.name),
            new DoesNotOverlap(this.card, this.affinities),

            ...tagChecks,
        ];
    }

    get tagChecks() {
        return [
            ...createTextChecks(this.tag, { within: this.entry }),

            new IsAdjacent(this.tag, this.name),
            new DoesNotOverlap(this.name, this.tag),
        ];
    }
}

class EntryNarrowerThanPhoneWide extends PersonaTest {
    static get screen() {
        return narrowerThan("--phone-wide");
    }

    get checks() {
        return [...super.checks, new StaysOnOneLine(this.name)];
    }
}

class EntryWiderThanPhoneWide extends PersonaTest {
    constructor(entry) {
        super(entry);

        this.columns = domSearch(this.list, "columns");
    }

    get checks() {
        return [
            ...super.checks,

            new IsAdjacent(this.affinities, this.name),
            new IsHoverable(this.affinities.lastElementChild),

            ...this.#columnChecks,
        ];
    }

    get #columnChecks() {
        const elements = Object.values(RESISTIBLE_ELEMENT);

        return elements.map((element) => this.#createAffinityCheck(element));
    }

    #createAffinityCheck(element) {
        const selector = `[data-element="${element}"]`;
        const affinity = domSearch(this.affinities, selector);
        const column = domSearch(this.columns, selector);

        return new EdgeAlignBoth(affinity, column);
    }
}

class EntryWithFadedAffinities extends EntryWiderThanPhoneWide {
    static get screen() {
        return narrowerThan("--persona-list-without-arcana");
    }

    get checks() {
        return [...super.checks, new StaysOnOneLine(this.name)];
    }
}

class EntryWithoutArcana extends EntryWiderThanPhoneWide {
    static get screen() {
        return narrowerThan("--persona-list-with-arcana");
    }

    get checks() {
        return [
            ...super.checks,

            new DoesNotOverlap(this.name, this.affinities),
        ];
    }

    get tagChecks() {
        return [
            ...super.tagChecks,

            new DoesNotOverlap(this.tag, this.affinities),
        ];
    }
}

class EntryWithArcana extends EntryWiderThanPhoneWide {
    static get screen() {
        return widerThan("--persona-list-with-arcana");
    }

    constructor(entry) {
        super(entry);

        this.arcana = domSearch(entry, "arcana");
    }

    get checks() {
        return [
            ...super.checks,

            ...createTextChecks(this.arcana, { within: this.entry }),
            new StaysOnOneLine(this.arcana),

            new IsAdjacent(this.arcana, this.name),

            new DoesNotOverlap(this.name, this.arcana),
            new DoesNotOverlap(this.arcana, this.affinities),

            new EdgeAlignBoth(this.arcana, domSearch(this.columns, "arcana")),
        ];
    }

    get tagChecks() {
        return [
            ...super.tagChecks,

            new DoesNotOverlap(this.arcana, this.tag),
            new DoesNotOverlap(this.tag, this.affinities),
        ];
    }
}

const narrowestFirst = [
    EntryNarrowerThanPhoneWide,
    EntryWithFadedAffinities,
    EntryWithoutArcana,
    EntryWithArcana,
];

export function canvasTests(canvas) {
    const Entry = narrowestFirst.find(fitsThisScreen);
    const entries = [...canvas.querySelectorAll("persona-list > persona")];

    return entries.map((entry) => new Entry(entry));
}
