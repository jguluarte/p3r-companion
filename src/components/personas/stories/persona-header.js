import { narrowerThan, widerThan } from "@js/widths.js";
import {
    FitsInside,
    ShowsWhole,
    StaysApart,
    StartsBelow,
    StaysInWidth,
    StaysOnOneLine,
    DropsFlushRight,
    MatchesLineHeight,
    WrapsBetweenWords,
    StartsDirectlyBelow,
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
        const where = `${name} at ${innerWidth}px`;
        const failures = this.checks.map((check) => check.failure);

        return failures
            .filter(Boolean)
            .map((failure) => `${where}: ${failure}`);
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

class HeaderNarrowerThanTabletWide extends PersonaHeader {
    static get screen() {
        return narrowerThan("--tablet-wide");
    }

    get checks() {
        return [
            ...super.checks,
            ...this.#tabChecks,
            ...this.#heartItemChecks,
            new WrapsBetweenWords(this.name),
        ];
    }

    get #tabChecks() {
        if (!this.tabs) return [];

        return [
            new FitsInside(this.tabs, this.detail),
            new StaysApart(this.name, this.tabs),
            new StaysApart(this.profile, this.tabs),
        ];
    }

    get #heartItemChecks() {
        if (!this.heartItem) return [];

        return [new StaysOnOneLine(this.heartItem)];
    }
}

class HeaderNarrowerThanPhoneWide extends HeaderNarrowerThanTabletWide {
    static get screen() {
        return narrowerThan("--phone-wide");
    }

    get checks() {
        return [
            ...super.checks,
            new StartsDirectlyBelow(this.header, this.bar),
            new SharesBaselineBeside(this.profile, this.name),
            new DropsFlushRight(this.profile, {
                below: this.name,
                within: this.header,
            }),
        ];
    }
}

class HeaderWiderThanPhoneWide extends HeaderNarrowerThanTabletWide {
    static get screen() {
        return `${super.screen} and ${widerThan("--phone-wide")}`;
    }

    get checks() {
        return [
            ...super.checks,
            new StartsBelow(this.profile, this.name),
            ...this.#tabRowChecks,
        ];
    }

    get #tabRowChecks() {
        if (!this.tabs) return [];

        return [
            new StartsBelow(this.tabs, this.name),
            new SharesBaselineBeside(this.profile, this.tabs),
        ];
    }
}

const narrowestFirst = [
    HeaderNarrowerThanPhoneWide,
    HeaderWiderThanPhoneWide,
    HeaderWiderThanTabletWide,
];

const fitsThisScreen = (Header) => matchMedia(Header.screen).matches;

export function headerOnThisScreen(root, persona) {
    const Header = narrowestFirst.find(fitsThisScreen);

    return new Header(root, persona);
}
