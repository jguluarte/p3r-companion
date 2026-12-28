import { RESISTIBLE_ELEMENT } from "@constants";
import { narrowerThan, widerThan } from "@js/widths.js";
import {
    FitsInside,
    IsAdjacent,
    EdgeAlignBoth,
    HasNoOverflow,
    DoesNotOverlap,
    IsFullyVisible,
    StaysOnOneLine,
    DoesNotBreakWords,
} from "@components/stories/layout-checks.js";
import {
    domSearch,
    fitsThisScreen,
} from "@components/stories/checked-layout.js";
import { PersonaLayout } from "./persona-layout.js";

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

            ...tagChecks,
        ];
    }

    get tagChecks() {
        return [
            new HasNoOverflow(this.tag),
            new IsAdjacent(this.tag, this.name),
        ];
    }
}

class EntryNarrowerThanPhoneWide extends PersonaEntry {
    static get screen() {
        return narrowerThan("--phone-wide");
    }

    get checks() {
        return [
            ...super.checks,

            new StaysOnOneLine(this.name),
            new DoesNotOverlap(this.card, this.affinities),
        ];
    }

    get tagChecks() {
        return [
            ...super.tagChecks,

            new FitsInside(this.tag, this.entry),
            new DoesNotOverlap(this.name, this.tag),
        ];
    }
}

class EntryWiderThanPhoneWide extends PersonaEntry {
    static get screen() {
        return widerThan("--phone-wide");
    }

    constructor(entry, persona) {
        super(entry, persona);

        this.arcana = domSearch(entry, "arcana");
        this.columns = domSearch(this.list, "columns");
    }

    get checks() {
        return [
            ...super.checks,

            new HasNoOverflow(this.arcana),
            new StaysOnOneLine(this.arcana),

            new IsAdjacent(this.arcana, this.name),
            new IsAdjacent(this.affinities, this.name),

            new DoesNotOverlap(this.name, this.arcana),
            new DoesNotOverlap(this.arcana, this.affinities),

            ...this.#columnChecks,
        ];
    }

    get tagChecks() {
        return [
            ...super.tagChecks,

            new DoesNotOverlap(this.arcana, this.tag),
            new DoesNotOverlap(this.tag, this.affinities),
        ];
    }

    get #columnChecks() {
        const elements = Object.values(RESISTIBLE_ELEMENT);

        return [
            new EdgeAlignBoth(this.arcana, domSearch(this.columns, "arcana")),
            ...elements.map((element) => this.#createAffinityCheck(element)),
        ];
    }

    #createAffinityCheck(element) {
        const selector = `[data-element="${element}"]`;
        const affinity = domSearch(this.affinities, selector);
        const column = domSearch(this.columns, selector);

        return new EdgeAlignBoth(affinity, column);
    }
}

const narrowestFirst = [EntryNarrowerThanPhoneWide, EntryWiderThanPhoneWide];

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
