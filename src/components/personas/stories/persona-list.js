import { narrowerThan, widerThan } from "@js/widths.js";
import {
    FitsInside,
    ShowsWhole,
    StaysApart,
    SharesColumn,
    StaysInWidth,
    StaysOnOneLine,
    WrapsBetweenWords,
} from "@components/stories/layout-checks.js";

class PersonaRow {
    constructor(row) {
        this.row = row;
        this.list = row.parentElement;

        this.card = row.querySelector("compendium-card");
        this.name = row.querySelector("name");
        this.arcana = row.querySelector("arcana");
        this.tags = [...row.querySelectorAll("tag")];
        this.affinities = row.querySelector("elemental-affinities");
    }

    get failures() {
        const name = this.name.textContent;
        const failures = this.checks.map((check) => check.failure);

        return failures.filter(Boolean).map((failure) => `${name}: ${failure}`);
    }

    get checks() {
        return [
            new FitsInside(this.row, this.list),

            new ShowsWhole(this.name),
            new StaysInWidth(this.name),
            new WrapsBetweenWords(this.name),

            new StaysApart(this.card, this.name),

            ...this.tags.flatMap((tag) => this.checksOfTag(tag)),
        ];
    }

    checksOfTag(tag) {
        return [new StaysInWidth(tag)];
    }
}

class RowNarrowerThanPhoneWide extends PersonaRow {
    static get screen() {
        return narrowerThan("--phone-wide");
    }

    get checks() {
        return [...super.checks, new StaysOnOneLine(this.name)];
    }

    checksOfTag(tag) {
        return [
            ...super.checksOfTag(tag),
            new FitsInside(tag, this.row),
            new StaysApart(this.name, tag),
        ];
    }
}

// FIXME: checked at 834 and 1440 only: from 520 to 610 the list runs past the
// page, and up to 730 a DLC tag's word runs past the tag
class RowWiderThanPhoneWide extends PersonaRow {
    static get screen() {
        return widerThan("--phone-wide");
    }

    get checks() {
        return [
            ...super.checks,

            new StaysInWidth(this.arcana),
            new StaysOnOneLine(this.arcana),

            new StaysApart(this.name, this.arcana),
            new StaysApart(this.arcana, this.affinities),

            ...this.#columnChecks,
        ];
    }

    checksOfTag(tag) {
        return [
            ...super.checksOfTag(tag),
            new StaysApart(this.arcana, tag),
            new StaysApart(tag, this.affinities),
        ];
    }

    get #columnChecks() {
        const elements = [...this.affinities.querySelectorAll("element")];
        const arcanaHead = this.list.querySelector("columns > arcana");

        return [
            new SharesColumn(this.arcana, arcanaHead),
            ...elements.map((element) => this.#elementCheck(element)),
        ];
    }

    #elementCheck(element) {
        const sameElement = `[data-element="${element.dataset.element}"]`;
        const head = this.list.querySelector(`columns ${sameElement}`);

        return new SharesColumn(element, head);
    }
}

const rowsByScreen = [RowNarrowerThanPhoneWide, RowWiderThanPhoneWide];
const fitsThisScreen = (Row) => matchMedia(Row.screen).matches;

export class PersonaList {
    constructor(root) {
        const Row = rowsByScreen.find(fitsThisScreen);
        const rows = [...root.querySelectorAll("persona-list > persona")];

        this.document = document.documentElement;
        this.rows = rows.map((row) => new Row(row));
    }

    get failures() {
        const { failure } = new StaysInWidth(this.document);
        const rowFailures = this.rows.flatMap((row) => row.failures);

        return [failure, ...rowFailures].filter(Boolean);
    }
}
