import { RESISTIBLE_ELEMENT } from "@constants";
import { narrowerThan, widerThan } from "@js/widths.js";
import {
    FitsInside,
    ShowsWhole,
    StaysApart,
    StaysBeside,
    StaysInWidth,
    StaysOnOneLine,
    WrapsBetweenWords,
    SharesLeftAndRight,
} from "@components/stories/layout-checks.js";

function find(root, selector) {
    const element = root.querySelector(selector);

    if (!element) throw new Error(`Nothing matches "${selector}"`);

    return element;
}

class PersonaRow {
    #persona;

    constructor(row, persona) {
        this.#persona = persona;

        this.row = row;
        this.list = row.parentElement;
        this.columns = find(this.list, "columns");

        this.card = find(row, "compendium-card");
        this.name = find(row, "name");
        this.arcana = find(row, "arcana");
        this.affinities = find(row, "elemental-affinities");

        this.tag = persona.isDLC ? find(row, "tag.dlc") : null;
    }

    get failures() {
        const { name } = this.#persona;
        const failures = this.checks.map((check) => check.failure);

        return failures.filter(Boolean).map((failure) => `${name}: ${failure}`);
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

// FIXME: checked at 834 and 1440 only: from 520 to 610 the rows run past the
// list, and up to 720 a DLC tag's word runs past the tag
class RowWiderThanPhoneWide extends PersonaRow {
    static get screen() {
        return widerThan("--phone-wide");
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
            new SharesLeftAndRight(this.arcana, arcanaHead),
            ...elements.map((element) => this.#elementCheck(element)),
        ];
    }

    #elementCheck(element) {
        const selector = `[data-element="${element}"]`;
        const head = find(this.columns, selector);

        return new SharesLeftAndRight(find(this.affinities, selector), head);
    }
}

const rowsByScreen = [RowNarrowerThanPhoneWide, RowWiderThanPhoneWide];
const fitsThisScreen = (Row) => matchMedia(Row.screen).matches;

export class PersonaList {
    constructor(root, personas) {
        const Row = rowsByScreen.find(fitsThisScreen);
        const rows = [...root.querySelectorAll("persona-list > persona")];

        this.document = document.documentElement;
        this.rows = rows.map((row, index) => new Row(row, personas[index]));
    }

    get failures() {
        const { failure } = new StaysInWidth(this.document);
        const rowFailures = this.rows.flatMap((row) => row.failures);

        return [failure, ...rowFailures].filter(Boolean);
    }
}
