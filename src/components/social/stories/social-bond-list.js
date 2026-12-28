import {
    IsBelow,
    FitsInside,
    IsCentered,
    DoesNotOverlap,
    MatchesHeightWhenAdjacent,
} from "@components/stories/layout-checks.js";
import {
    ListTest,
    domSearch,
    LayoutTest,
    domSearchAll,
    createTextChecks,
} from "@components/stories/layout-test.js";

class SocialBondTest extends LayoutTest {
    constructor(card, arcana) {
        super(arcana);

        this.card = card;
        this.list = card.parentElement;
        this.previousCard = card.previousElementSibling;

        this.arcana = domSearch(card, "arcana");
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

export function createListTest(root, arcana) {
    const cards = domSearchAll(root, "social-bond-list > social-bond", {
        exactly: arcana.length,
    });

    return new ListTest(
        cards.map((card, index) => new SocialBondTest(card, arcana[index])),
    );
}
