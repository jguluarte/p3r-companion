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
} from "@components/test/layout.js";

export class PersonaHeader {
    #root;
    #persona;

    #page = document.documentElement;
    #bar;
    #detail;
    #header;
    #card;
    #name;
    #profile;
    #arcana;
    #level;

    constructor(root, persona) {
        this.#root = root;
        this.#persona = persona;

        this.#bar = this.#find("app-header");
        this.#detail = this.#find("main > persona");
        this.#header = this.#find("identity > header");
        this.#card = this.#find("nameplate > compendium-card");
        this.#name = this.#find("nameplate name");
        this.#profile = this.#find("profile");
        this.#arcana = this.#find("profile > arcana");
        this.#level = this.#find("profile > level");
    }

    get breaches() {
        const { name } = this.#persona;
        const breaches = this.#guarantees.map((guarantee) => guarantee.breach);

        return breaches.filter(Boolean).map((breach) => `${name}: ${breach}`);
    }

    get #guarantees() {
        if (this.#isWiderThan("--tablet-wide")) return this.#asACard;
        if (this.#isWiderThan("--phone-wide")) return this.#inARow;

        return this.#onAnUprightPhone;
    }

    // FIXME: in the card the longest word breaks mid-word, and the longest
    // heart item takes two lines
    get #asACard() {
        return this.#onEveryScreen;
    }

    get #inARow() {
        return [
            ...this.#onEveryScreen,
            ...this.#withTabs,
            ...this.#withAHeartItem,
            new WrapsBetweenWords(this.#name),
        ];
    }

    get #onAnUprightPhone() {
        return [
            ...this.#inARow,
            new StartsRightBelow(this.#header, this.#bar),
            new SharesBaselineBeside(this.#profile, this.#name),
            new DropsFlushRight(this.#profile, {
                below: this.#name,
                within: this.#header,
            }),
        ];
    }

    get #onEveryScreen() {
        return [
            new StaysInWidth(this.#page),
            new StaysInWidth(this.#detail),
            new StaysInWidth(this.#name),

            new FitsInside(this.#name, this.#detail),
            new FitsInside(this.#profile, this.#detail),

            new ShowsWhole(this.#name),
            new ShowsWhole(this.#profile),

            new StaysApart(this.#name, this.#profile),

            new StaysOnOneLine(this.#arcana),
            new StaysOnOneLine(this.#level),

            new MatchesLineHeight(this.#card, this.#name),
        ];
    }

    get #withTabs() {
        if (this.#persona.isDLC) return [];

        const tabs = this.#find("persona > tablist");

        return [
            new FitsInside(tabs, this.#detail),
            new StaysApart(this.#name, tabs),
            new StaysApart(this.#profile, tabs),
        ];
    }

    get #withAHeartItem() {
        if (!this.#persona.heartItem) return [];

        return [new StaysOnOneLine(this.#find("profile > heart-item"))];
    }

    #find(selector) {
        const element = this.#root.querySelector(selector);

        if (!element) throw new Error(`Nothing matches "${selector}"`);

        return element;
    }

    #isWiderThan(width) {
        const breakpoint = getComputedStyle(this.#page).getPropertyValue(width);

        return matchMedia(`(width >= ${breakpoint})`).matches;
    }
}
