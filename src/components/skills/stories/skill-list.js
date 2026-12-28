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
    StaysOnOneLine,
} from "@components/stories/layout-checks.js";
import {
    domSearch,
    LayoutTest,
    fitsThisScreen,
    createTextChecks,
} from "@components/stories/layout-test.js";

class SkillTest extends LayoutTest {
    constructor(entry) {
        const name = domSearch(entry, "name");

        super({ name: name.textContent });

        this.document = document.documentElement;
        this.entry = entry;
        this.list = entry.parentElement;
        this.columns = domSearch(this.list, "columns");

        this.name = name;
        this.type = domSearch(entry, "type");
        this.cost = domSearch(entry, "cost");
        this.description = domSearch(entry, "description");
    }

    get checks() {
        const { name, type, cost, description } = this;
        const texts = [name, type, cost, description];

        return [
            new HasNoOverflow(this.document),
            new FitsInside(this.entry, this.list),

            ...texts.flatMap((text) =>
                createTextChecks(text, { within: this.entry }),
            ),

            new StaysOnOneLine(type),

            new IsAdjacent(type, name),
            new IsAdjacent(cost, name),

            new DoesNotOverlap(name, type),
            new DoesNotOverlap(type, cost),

            new EdgeAlignBoth(type, domSearch(this.columns, "type")),
            new EdgeAlignRight(cost, domSearch(this.columns, "cost")),
        ];
    }
}

class SkillNarrowerThanTablet extends SkillTest {
    static get screen() {
        return narrowerThan("--tablet");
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

class SkillWiderThanTablet extends SkillTest {
    static get screen() {
        return widerThan("--tablet");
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

const narrowestFirst = [SkillNarrowerThanTablet, SkillWiderThanTablet];

export function canvasTests(canvas) {
    const Skill = narrowestFirst.find(fitsThisScreen);
    const entries = [...canvas.querySelectorAll("skill-list > skill")];

    return entries.map((entry) => new Skill(entry));
}
