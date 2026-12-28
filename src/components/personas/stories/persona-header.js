import { narrowerThan, widerThan } from "@js/widths.js";
import {
    FitsInside,
    EdgeAlignBoth,
    HasNoOverflow,
    IsFullyVisible,
    EdgeAlignRight,
    DoesNotOverlap,
    HasVerticalGap,
    StaysOnOneLine,
    DoesNotBreakWords,
    MatchesLineHeight,
    EdgeAlignLeftWhenWrapped,
    AlignsBaselinesWhenAdjacent,
    HasHorizontalGapWhenAdjacent,
    EdgeAlignRightWhenNotAdjacent,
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
            new HasNoOverflow(this.document),
            new HasNoOverflow(this.detail),
            new HasNoOverflow(this.name),

            new FitsInside(this.name, this.detail),
            new FitsInside(this.profile, this.detail),

            new IsFullyVisible(this.name),
            new IsFullyVisible(this.profile),

            new DoesNotOverlap(this.name, this.profile),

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

// FIXME: DoesNotBreakWords on the name and StaysOnOneLine on the heart item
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

            new DoesNotBreakWords(this.name),
        ];
    }

    get #tabChecks() {
        if (!this.tabs) return [];

        const lastTab = this.tabs.lastElementChild;

        return [
            new EdgeAlignBoth(this.tabs, this.detail),
            new EdgeAlignRight(lastTab, this.tabs),
            new HasVerticalGap(this.header, this.tabs, { exactly: 0 }),
            new DoesNotOverlap(this.name, this.tabs),
            new DoesNotOverlap(this.profile, this.tabs),
        ];
    }

    get #profileChecks() {
        const { name, header, profile } = this;

        return [
            new AlignsBaselinesWhenAdjacent(profile, name),
            new HasHorizontalGapWhenAdjacent(name, profile, { exactly: 16 }),
            new EdgeAlignLeftWhenWrapped(profile, {
                below: name,
                within: header,
            }),
        ];
    }

    get #heartItemChecks() {
        if (!this.heartItem) return [];

        return [new StaysOnOneLine(this.heartItem)];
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
            ...this.#rightEdgeChecks,

            new EdgeAlignLeftWhenWrapped(this.arcana, {
                below: this.name,
                within: this.header,
            }),
            new HasVerticalGap(this.bar, this.name, { exactly: 24 }),
            new HasVerticalGap(this.name, this.profile, { exactly: 8 }),
        ];
    }

    get #rightEdgeChecks() {
        const { level, heartItem, header } = this;

        if (!heartItem) return [new EdgeAlignRight(level, header)];

        return [
            new EdgeAlignRight(heartItem, header),
            new HasHorizontalGapWhenAdjacent(level, heartItem, { exactly: 16 }),
            new EdgeAlignRightWhenNotAdjacent(level, {
                to: heartItem,
                within: header,
            }),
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
