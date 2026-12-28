import { narrowerThan, widerThan } from "@js/widths.js";
import {
    IsBelow,
    IsHidden,
    FitsInside,
    IsAdjacent,
    EdgeAlignBoth,
    HasNoOverflow,
    DoesNotOverlap,
    EdgeAlignRight,
    IsFullyVisible,
    StaysOnOneLine,
    DoesNotBreakWords,
} from "@components/stories/layout-checks.js";
import {
    domSearch,
    ListLayout,
    CheckedLayout,
    fitsThisScreen,
} from "@components/stories/checked-layout.js";

class SkillLayout extends CheckedLayout {
    constructor(entry, skill) {
        super(skill);

        this.entry = entry;
        this.list = entry.parentElement;
        this.columns = domSearch(this.list, "columns");

        this.name = domSearch(entry, "name");
        this.type = domSearch(entry, "type");
        this.cost = domSearch(entry, "cost");
        this.description = domSearch(entry, "description");
    }

    get checks() {
        const { name, type, cost, description } = this;
        const texts = [name, type, cost, description];

        return [
            new FitsInside(this.entry, this.list),

            ...texts.flatMap((text) => this.#createTextChecks(text)),

            new StaysOnOneLine(type),

            new IsAdjacent(type, name),
            new IsAdjacent(cost, name),

            new DoesNotOverlap(name, type),
            new DoesNotOverlap(type, cost),

            new EdgeAlignBoth(type, domSearch(this.columns, "type")),
            new EdgeAlignRight(cost, domSearch(this.columns, "cost")),
        ];
    }

    #createTextChecks(text) {
        return [
            new FitsInside(text, this.entry),
            new HasNoOverflow(text),
            new IsFullyVisible(text),
            new DoesNotBreakWords(text),
        ];
    }
}

class SkillNarrowerThanPhoneWide extends SkillLayout {
    static get screen() {
        return narrowerThan("--phone-wide");
    }

    get checks() {
        const { name, type, cost, description } = this;

        return [
            ...super.checks,

            new IsBelow(description, name),
            new IsBelow(description, type),
            new IsBelow(description, cost),
            new EdgeAlignBoth(description, this.entry),

            new IsHidden(domSearch(this.columns, "description")),
        ];
    }
}

class SkillWiderThanPhoneWide extends SkillLayout {
    static get screen() {
        return widerThan("--phone-wide");
    }

    get checks() {
        const { name, cost, columns, description } = this;

        return [
            ...super.checks,

            new IsAdjacent(description, name),
            new DoesNotOverlap(cost, description),
            new EdgeAlignBoth(description, domSearch(columns, "description")),
        ];
    }
}

const narrowestFirst = [SkillNarrowerThanPhoneWide, SkillWiderThanPhoneWide];

export function listOnThisScreen(root, skills) {
    const Skill = narrowestFirst.find(fitsThisScreen);
    const entries = [...root.querySelectorAll("skill-list > skill")];

    return new ListLayout(
        entries.map((entry) => {
            const { textContent: name } = domSearch(entry, "name");

            return new Skill(entry, skills.get(name));
        }),
    );
}
