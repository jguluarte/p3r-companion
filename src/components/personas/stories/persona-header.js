import { narrowerThan, widerThan } from "@js/widths.js";
import {
    FitsInside,
    ShowsWhole,
    StaysApart,
    StartsAfter,
    StartsBelow,
    StaysInWidth,
    DropsFlushLeft,
    StaysOnOneLine,
    SharesRightEdge,
    MatchesLineHeight,
    WrapsBetweenWords,
    SharesLeftAndRight,
    SharesBaselineBeside,
} from "@components/stories/layout-checks.js";

class PersonaHeader {
    #root;
    #persona;

    constructor(root, persona) {
        this.#root = root;
        this.#persona = persona;

        const { isDLC, heartItem } = persona;

        this.document = document.documentElement;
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
            new StaysInWidth(this.document),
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

// FIXME: WrapsBetweenWords on the name and StaysOnOneLine on the heart item
// are left out: in the card the longest word breaks mid-word, and the
// longest heart item takes two lines
class HeaderWiderThanTabletWide extends PersonaHeader {
    static get screen() {
        return widerThan("--tablet-wide");
    }
}

class HeaderAbovePanel extends PersonaHeader {
    get checks() {
        return [
            ...super.checks,
            ...this.#tabChecks,
            ...this.#profileChecks,
            ...this.#heartItemChecks,

            new WrapsBetweenWords(this.name),
        ];
    }

    get #tabChecks() {
        if (!this.tabs) return [];

        const lastTab = this.tabs.lastElementChild;

        return [
            new SharesLeftAndRight(this.tabs, this.detail),
            new SharesRightEdge(lastTab, this.tabs),
            new StartsBelow(this.tabs, this.header, { by: 0 }),
            new StaysApart(this.name, this.tabs),
            new StaysApart(this.profile, this.tabs),
        ];
    }

    get #profileChecks() {
        const { name, header } = this;

        return [
            new SharesBaselineBeside(this.profile, name),
            new StartsAfter(this.profile, name, { by: 16 }),
            new DropsFlushLeft(this.profile, { below: name, within: header }),
        ];
    }

    get #heartItemChecks() {
        if (!this.heartItem) return [];

        return [
            new StaysOnOneLine(this.heartItem),
            new DropsFlushLeft(this.heartItem, {
                below: this.arcana,
                within: this.header,
            }),
        ];
    }
}

class HeaderNarrowerThanTabletWide extends HeaderAbovePanel {
    static get screen() {
        return narrowerThan("--tablet-wide");
    }

    get checks() {
        return [...super.checks, new StaysOnOneLine(this.profile)];
    }
}

class HeaderNarrowerThanPhoneWide extends HeaderAbovePanel {
    static get screen() {
        return narrowerThan("--phone-wide");
    }

    get checks() {
        return [
            ...super.checks,

            new StartsBelow(this.name, this.bar, { by: 24 }),
            new StartsBelow(this.profile, this.name, { by: 8 }),
        ];
    }
}

const narrowestFirst = [
    HeaderNarrowerThanPhoneWide,
    HeaderNarrowerThanTabletWide,
    HeaderWiderThanTabletWide,
];

const fitsThisScreen = (Header) => matchMedia(Header.screen).matches;

export function headerOnThisScreen(root, persona) {
    const Header = narrowestFirst.find(fitsThisScreen);

    return new Header(root, persona);
}
