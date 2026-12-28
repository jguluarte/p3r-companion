import {
    IsBelow,
    FitsInside,
    IsCentered,
    HasNoOverflow,
    DoesNotOverlap,
    MatchesHeightWhenAdjacent,
} from "@components/stories/layout-checks.js";
import {
    domSearch,
    LayoutTest,
    createTextChecks,
} from "@components/stories/layout-test.js";

class SocialBondTest extends LayoutTest {
    constructor(card) {
        const arcana = domSearch(card, "arcana");

        super({ name: arcana.textContent });

        this.document = document.documentElement;
        this.card = card;
        this.list = card.parentElement;
        this.previousCard = card.previousElementSibling;

        this.arcana = arcana;
        this.character = domSearch(card, "character");
        this.rank = domSearch(card, "rank");
        this.reward = domSearch(card, "reward");

        this.topIndex = domSearch(card, "index:first-child");
        this.bottomIndex = domSearch(card, "index:last-child");
    }

    get checks() {
        const { card, arcana, character, rank, reward } = this;
        const texts = [arcana, character, rank, ...reward.children];

        return [
            new HasNoOverflow(this.document),
            new FitsInside(card, this.list),
            ...this.#heightChecks,

            ...texts.flatMap((text) =>
                createTextChecks(text, { within: card }),
            ),
            ...texts.flatMap((text) => this.#createIndexChecks(text)),

            new IsBelow(character, arcana),
            new IsBelow(rank, character),
            new IsBelow(reward, rank),

            new IsCentered(arcana, card),
            new IsCentered(character, card),
            new IsCentered(rank, card),
        ];
    }

    get #heightChecks() {
        if (!this.previousCard) return [];

        return [new MatchesHeightWhenAdjacent(this.card, this.previousCard)];
    }

    #createIndexChecks(text) {
        return [
            new DoesNotOverlap(text, this.topIndex),
            new DoesNotOverlap(text, this.bottomIndex),
        ];
    }
}

export function canvasTests(canvas) {
    const cards = [
        ...canvas.querySelectorAll("social-bond-list > social-bond"),
    ];

    return cards.map((card) => new SocialBondTest(card));
}
