import { narrowerThan, widerThan } from "@js/widths.js";
import {
    FitsInside,
    ShowsWhole,
    StaysApart,
    StaysBeside,
    StaysInWidth,
    StaysOnOneLine,
    DropsFlushRight,
    StartsLevelWith,
    MatchesLineHeight,
    WrapsBetweenWords,
    StartsDirectlyBelow,
    SharesBaselineBeside,
} from "@components/stories/layout-checks.js";

export const rowLayoutWidths = [520, 600, 680, 768, 834, 960, 1079];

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
        const onThisScreen = `${name} at ${innerWidth}px`;

        return failures
            .filter(Boolean)
            .map((failure) => `${onThisScreen}: ${failure}`);
    }

    get profileParts() {
        return [this.arcana, this.level, this.heartItem].filter(Boolean);
    }

    get checks() {
        return [
            new StaysInWidth(this.document),
            new StaysInWidth(this.detail),
            new StaysInWidth(this.name),

            new FitsInside(this.name, this.detail),
            new ShowsWhole(this.name),

            ...this.profileParts.flatMap((part) => this.#partChecks(part)),

            new StaysOnOneLine(this.arcana),
            new StaysOnOneLine(this.level),

            new MatchesLineHeight(this.card, this.name),
        ];
    }

    #partChecks(part) {
        return [
            new FitsInside(part, this.detail),
            new ShowsWhole(part),
            new StaysApart(this.name, part),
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

class HeaderAboveTabs extends PersonaHeader {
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

        const apartFromTabs = (part) => new StaysApart(part, this.tabs);

        return [
            new FitsInside(this.tabs, this.detail),
            new StaysApart(this.name, this.tabs),
            ...this.profileParts.map(apartFromTabs),
        ];
    }

    get #heartItemChecks() {
        if (!this.heartItem) return [];

        return [new StaysOnOneLine(this.heartItem)];
    }
}

class HeaderNarrowerThanPhoneWide extends HeaderAboveTabs {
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

class HeaderNarrowerThanTablet extends HeaderAboveTabs {
    static get screen() {
        return narrowerThan("--tablet");
    }

    get checks() {
        return [
            ...super.checks,
            ...this.besideTheName,
            ...this.#heartItemRowChecks,
        ];
    }

    get besideTheName() {
        return [
            new StartsLevelWith(this.arcana, this.name),
            new StaysBeside(this.level, this.name),
            new SharesBaselineBeside(this.level, this.name),
        ];
    }

    get #heartItemRowChecks() {
        if (!this.tabs) return [];

        const tabsAtTheRight = new DropsFlushRight(this.tabs, {
            below: this.name,
            within: this.detail,
        });

        if (!this.heartItem) return [tabsAtTheRight];

        return [
            tabsAtTheRight,
            new StaysBeside(this.heartItem, this.tabs),
            new SharesBaselineBeside(this.heartItem, this.tabs),
        ];
    }
}

class HeaderNarrowerThanTabletWide extends HeaderNarrowerThanTablet {
    static get screen() {
        return narrowerThan("--tablet-wide");
    }

    get besideTheName() {
        return [
            new StaysBeside(this.arcana, this.name),
            new StaysBeside(this.level, this.name),
            new SharesBaselineBeside(this.arcana, this.name),
            new SharesBaselineBeside(this.level, this.name),
        ];
    }
}

const narrowestFirst = [
    HeaderNarrowerThanPhoneWide,
    HeaderNarrowerThanTablet,
    HeaderNarrowerThanTabletWide,
    HeaderWiderThanTabletWide,
];

const fitsThisScreen = (Header) => matchMedia(Header.screen).matches;

export function headerOnThisScreen(root, persona) {
    const Header = narrowestFirst.find(fitsThisScreen);

    return new Header(root, persona);
}
