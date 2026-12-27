import {
    FitsInside,
    ShowsWhole,
    StaysApart,
    StaysInWidth,
    StaysOnOneLine,
    DropsFlushRight,
    StartsRightBelow,
    MatchesLineHeight,
    WrapsBetweenWords,
    SharesBaselineBeside,
} from "@components/stories/layout-checks.js";

const widthOf = (breakpoint) => {
    const { documentElement } = document;

    return getComputedStyle(documentElement).getPropertyValue(breakpoint);
};

const narrowerThan = (breakpoint) => `(width < ${widthOf(breakpoint)})`;
const widerThan = (breakpoint) => `(width >= ${widthOf(breakpoint)})`;

class PersonaHeader {
    #root;
    #persona;

    constructor(root, persona) {
        this.#root = root;
        this.#persona = persona;

        const { isDLC, heartItem } = persona;

        this.page = document.documentElement;
        this.bar = this.#find("app-header");
        this.detail = this.#find("main > persona");
        this.header = this.#find("identity > header");
        this.card = this.#find("nameplate > compendium-card");
        this.name = this.#find("nameplate name");
        this.profile = this.#find("profile");
        this.arcana = this.#find("profile > arcana");
        this.level = this.#find("profile > level");

        this.tabs = isDLC ? null : this.#find("persona > tablist");
        this.heartItem = heartItem ? this.#find("profile > heart-item") : null;
    }

    get failures() {
        const { name } = this.#persona;
        const failures = this.checks.map((check) => check.failure);

        return failures.filter(Boolean).map((failure) => `${name}: ${failure}`);
    }

    get checks() {
        return [
            new StaysInWidth(this.page),
            new StaysInWidth(this.detail),
            new StaysInWidth(this.name),

            new FitsInside(this.name, this.detail),
            new FitsInside(this.profile, this.detail),

            new ShowsWhole(this.name),
            new ShowsWhole(this.profile),

            new StaysApart(this.name, this.profile),

            new StaysOnOneLine(this.arcana),
            new StaysOnOneLine(this.level),

            new MatchesLineHeight(this.card, this.name),
        ];
    }

    #find(selector) {
        const element = this.#root.querySelector(selector);

        if (!element) throw new Error(`Nothing matches "${selector}"`);

        return element;
    }
}

// FIXME: in the card the longest word breaks mid-word, and the longest
// heart item takes two lines
export class HeaderWiderThanTabletWide extends PersonaHeader {
    static get screen() {
        return widerThan("--tablet-wide");
    }
}

export class HeaderNarrowerThanTabletWide extends PersonaHeader {
    static get screen() {
        return narrowerThan("--tablet-wide");
    }

    get checks() {
        return [
            ...super.checks,
            ...this.#withTabs,
            ...this.#withAHeartItem,
            new WrapsBetweenWords(this.name),
        ];
    }

    get #withTabs() {
        if (!this.tabs) return [];

        return [
            new FitsInside(this.tabs, this.detail),
            new StaysApart(this.name, this.tabs),
            new StaysApart(this.profile, this.tabs),
        ];
    }

    get #withAHeartItem() {
        if (!this.heartItem) return [];

        return [new StaysOnOneLine(this.heartItem)];
    }
}

export class HeaderNarrowerThanPhoneWide extends HeaderNarrowerThanTabletWide {
    static get screen() {
        return narrowerThan("--phone-wide");
    }

    get checks() {
        return [
            ...super.checks,
            new StartsRightBelow(this.header, this.bar),
            new SharesBaselineBeside(this.profile, this.name),
            new DropsFlushRight(this.profile, {
                below: this.name,
                within: this.header,
            }),
        ];
    }
}
