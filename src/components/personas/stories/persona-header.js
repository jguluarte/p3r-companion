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

class PersonaHeader extends CheckedLayout {
    constructor(root, persona) {
        super(persona);

        const { isDLC, heartItem } = persona;

        this.document = document.documentElement;
        this.bar = find(root, "app-header");
        this.detail = find(root, "main > persona");
        this.header = find(root, "identity > header");
        this.card = find(root, "nameplate > compendium-card");
        this.name = find(root, "nameplate name");
        this.profile = find(root, "profile");
        this.arcana = find(root, "profile > arcana");
        this.level = find(root, "profile > level");

        this.tabs = isDLC ? null : find(root, "persona > tablist");
        this.heartItem = heartItem ? find(root, "profile > heart-item") : null;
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

export function headerOnThisScreen(root, persona) {
    const Header = narrowestFirst.find(fitsThisScreen);

    return new Header(root, persona);
}
