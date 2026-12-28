import { RESISTIBLE_ELEMENT } from "@constants";
import { narrowerThan, widerThan } from "@js/widths.js";
import {
    FitsInside,
    IsAdjacent,
    IsHoverable,
    EdgeAlignBoth,
    HasNoOverflow,
    DoesNotOverlap,
    IsFullyVisible,
    StaysOnOneLine,
    DoesNotBreakWords,
} from "@components/stories/layout-checks.js";
import { domSearch, PersonaLayout, fitsThisScreen } from "./persona-layout.js";

class PersonaEntry extends PersonaLayout {
    constructor(entry, persona) {
        super(persona);

        this.entry = entry;
        this.list = entry.parentElement;

        this.card = domSearch(entry, "compendium-card");
        this.name = domSearch(entry, "name");
        this.affinities = domSearch(entry, "elemental-affinities");

        this.tag = persona.isDLC ? domSearch(entry, "tag.dlc") : null;
    }

    get checks() {
        const tagChecks = this.tag ? this.tagChecks : [];

        return [
            new FitsInside(this.entry, this.list),

            new IsFullyVisible(this.name),
            new HasNoOverflow(this.name),
            new DoesNotBreakWords(this.name),

            new DoesNotOverlap(this.card, this.name),
            new DoesNotOverlap(this.card, this.affinities),

            ...tagChecks,
        ];
    }

    get tagChecks() {
        return [
            new HasNoOverflow(this.tag),
            new FitsInside(this.tag, this.entry),
            new IsAdjacent(this.tag, this.name),
            new DoesNotOverlap(this.name, this.tag),
        ];
    }
}

class EntryNarrowerThanPhoneWide extends PersonaEntry {
    static get screen() {
        return narrowerThan("--phone-wide");
    }

    get checks() {
        return [...super.checks, new StaysOnOneLine(this.name)];
    }
}

class EntryWiderThanPhoneWide extends PersonaEntry {
    constructor(entry, persona) {
        super(entry, persona);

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

    constructor(entry, persona) {
        super(entry, persona);

        this.arcana = domSearch(entry, "arcana");
    }

    get checks() {
        return [
            ...super.checks,

            new HasNoOverflow(this.arcana),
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

class ListLayout {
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

export function listOnThisScreen(root, personas) {
    const Entry = narrowestFirst.find(fitsThisScreen);
    const entries = [...root.querySelectorAll("persona-list > persona")];

    return new ListLayout(
        entries.map((entry, index) => new Entry(entry, personas[index])),
    );
}
