import { RESISTIBLE_ELEMENT } from "@constants";
import { narrowerThan, widerThan } from "@js/widths.js";
import {
    find,
    CheckedLayout,
    fitsThisScreen,
} from "@components/stories/checked-layout.js";
import {
    FitsInside,
    ShowsWhole,
    StaysApart,
    StaysBeside,
    StaysInWidth,
    StaysOnOneLine,
    WrapsBetweenWords,
    SharesSideEdges,
} from "@components/stories/layout-checks.js";

class PersonaRow extends CheckedLayout {
    constructor(row, persona) {
        super(persona);

        this.row = row;
        this.list = row.parentElement;

        this.card = find(row, "compendium-card");
        this.name = find(row, "name");
        this.affinities = find(row, "elemental-affinities");

        this.tag = persona.isDLC ? find(row, "tag.dlc") : null;
    }

    get checks() {
        const tagChecks = this.tag ? this.tagChecks : [];

        return [
            new FitsInside(this.row, this.list),

            new ShowsWhole(this.name),
            new StaysInWidth(this.name),
            new WrapsBetweenWords(this.name),

            new StaysApart(this.card, this.name),

            ...tagChecks,
        ];
    }

    get tagChecks() {
        return [
            new StaysInWidth(this.tag),
            new StaysBeside(this.tag, this.name),
        ];
    }
}

class RowNarrowerThanPhoneWide extends PersonaRow {
    static get screen() {
        return narrowerThan("--phone-wide");
    }

    get checks() {
        return [
            ...super.checks,

            new StaysOnOneLine(this.name),
            new StaysApart(this.card, this.affinities),
        ];
    }

    get tagChecks() {
        return [
            ...super.tagChecks,

            new FitsInside(this.tag, this.row),
            new StaysApart(this.name, this.tag),
        ];
    }
}

// FIXME: the list's stories lack the `betweenDevices` tag: from 520 to 610 the
// rows run past the list, and up to 720 a DLC tag's word runs past the tag
class RowWiderThanPhoneWide extends PersonaRow {
    static get screen() {
        return widerThan("--phone-wide");
    }

    constructor(row, persona) {
        super(row, persona);

        this.arcana = find(row, "arcana");
        this.columns = find(this.list, "columns");
    }

    get checks() {
        return [
            ...super.checks,

            new StaysInWidth(this.arcana),
            new StaysOnOneLine(this.arcana),

            new StaysBeside(this.arcana, this.name),
            new StaysBeside(this.affinities, this.name),

            new StaysApart(this.name, this.arcana),
            new StaysApart(this.arcana, this.affinities),

            ...this.#columnChecks,
        ];
    }

    get tagChecks() {
        return [
            ...super.tagChecks,

            new StaysApart(this.arcana, this.tag),
            new StaysApart(this.tag, this.affinities),
        ];
    }

    get #columnChecks() {
        const elements = Object.values(RESISTIBLE_ELEMENT);
        const arcanaHead = find(this.columns, "arcana");

        return [
            new SharesSideEdges(this.arcana, arcanaHead),
            ...elements.map((element) => this.#elementCheck(element)),
        ];
    }

    #elementCheck(element) {
        const selector = `[data-element="${element}"]`;
        const head = find(this.columns, selector);

        return new SharesSideEdges(find(this.affinities, selector), head);
    }
}

const narrowestFirst = [RowNarrowerThanPhoneWide, RowWiderThanPhoneWide];

class PersonaList {
    constructor(rows) {
        this.document = document.documentElement;
        this.rows = rows;
    }

    get failures() {
        const { failure } = new StaysInWidth(this.document);
        const rowFailures = this.rows.flatMap((row) => row.failures);

        return [failure, ...rowFailures].filter(Boolean);
    }
}

export function listOnThisScreen(root, personas) {
    const Row = narrowestFirst.find(fitsThisScreen);
    const rows = [...root.querySelectorAll("persona-list > persona")];

    return new PersonaList(
        rows.map((row, index) => new Row(row, personas[index])),
    );
}
