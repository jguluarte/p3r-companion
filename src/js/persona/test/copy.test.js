import { beforeEach, describe, expect, test } from "vitest";

import { STAT } from "@constants";
import { jackFrost } from "@js/persona/test/fixtures.js";
import { PersonaCopy, PersonaDraft } from "@js/persona/copy.svelte.js";

describe("a draft's level", () => {
    let draft;

    beforeEach(() => {
        draft = new PersonaDraft(PersonaCopy.fromDefault(jackFrost));
    });

    describe("raised", () => {
        test("is the new level", () => {
            draft.changeLevel(9, jackFrost);

            expect(draft.level).toBe(9);
        });

        test("learns the move of the level it reaches", () => {
            draft.changeLevel(10, jackFrost);

            expect(draft.moves).toEqual(["Bufu", "Pulinpa", "Mabufu"]);
        });

        test("learns every move it passes", () => {
            draft.changeLevel(12, jackFrost);

            expect(draft.moves).toEqual([
                "Bufu",
                "Pulinpa",
                "Mabufu",
                "Sonic Punch",
                "Freeze Boost",
            ]);
        });

        test("leaves out a move forgotten at a lower level", () => {
            draft.changeLevel(10, jackFrost);
            draft.forget("Mabufu");

            draft.changeLevel(11, jackFrost);

            expect(draft.moves).toEqual(["Bufu", "Pulinpa", "Sonic Punch"]);
        });

        test("learns a move it already knows only once", () => {
            draft.learn("Mabufu");

            draft.changeLevel(10, jackFrost);

            expect(draft.moves).toEqual(["Bufu", "Pulinpa", "Mabufu"]);
        });

        test("learns a move there's no space for", () => {
            const others = ["Dia", "Zio", "Agi", "Garu", "Kouha", "Eiha"];

            others.forEach((move) => draft.learn(move));
            draft.changeLevel(10, jackFrost);

            expect(draft.moves).toHaveLength(9);
            expect(draft.knows("Mabufu")).toBe(true);
        });
    });

    describe("lowered", () => {
        test("is the new level", () => {
            draft.changeLevel(12, jackFrost);
            draft.changeLevel(9, jackFrost);

            expect(draft.level).toBe(9);
        });

        test("forgets each move that raising it added", () => {
            draft.changeLevel(12, jackFrost);
            draft.changeLevel(10, jackFrost);

            expect(draft.moves).toEqual(["Bufu", "Pulinpa", "Mabufu"]);
        });

        test("keeps a move learned by hand before it was raised", () => {
            draft.learn("Sonic Punch");
            draft.changeLevel(12, jackFrost);

            draft.changeLevel(8, jackFrost);

            expect(draft.moves).toEqual(["Bufu", "Pulinpa", "Sonic Punch"]);
        });

        test("keeps a move forgotten and learned again by hand", () => {
            draft.changeLevel(10, jackFrost);
            draft.forget("Mabufu");
            draft.learn("Mabufu");

            draft.changeLevel(8, jackFrost);

            expect(draft.moves).toEqual(["Bufu", "Pulinpa", "Mabufu"]);
        });
    });
});

describe("a copy matches another", () => {
    let copy;
    let other;

    beforeEach(() => {
        copy = PersonaCopy.fromDefault(jackFrost);
        other = PersonaCopy.fromDefault(jackFrost);
    });

    test("with the same level, stats and moves", () => {
        expect(copy.matches(other)).toBe(true);
    });

    test("with the same moves in another order", () => {
        other.forget("Bufu");
        other.learn("Bufu");

        expect(other.moves).toEqual(["Pulinpa", "Bufu"]);
        expect(copy.matches(other)).toBe(true);
    });

    test("unless its level is different", () => {
        other.level = 9;

        expect(copy.matches(other)).toBe(false);
    });

    test("unless one of its stats is different", () => {
        other.stats.set(STAT.magic, 20);

        expect(copy.matches(other)).toBe(false);
    });

    test("unless one of its moves is different", () => {
        other.forget("Bufu");
        other.learn("Dia");

        expect(copy.matches(other)).toBe(false);
    });

    test("unless one of them has a move more", () => {
        other.learn("Dia");

        expect(copy.matches(other)).toBe(false);
        expect(other.matches(copy)).toBe(false);
    });
});

describe("a copy's move limit", () => {
    const sevenMoves = jackFrost.moves.concat("Dia");

    let copy;

    beforeEach(() => {
        const { level, stats } = jackFrost;

        copy = new PersonaCopy({ level, stats, moves: sevenMoves });
    });

    test("leaves space for an eighth move", () => {
        expect(copy.canLearn).toBe(true);
        expect(copy.hasTooManyMoves).toBe(false);
    });

    test("is reached with eight moves", () => {
        copy.learn("Zio");

        expect(copy.canLearn).toBe(false);
        expect(copy.hasTooManyMoves).toBe(false);
    });

    test("is passed with nine moves", () => {
        copy.learn("Zio");
        copy.learn("Agi");

        expect(copy.canLearn).toBe(false);
        expect(copy.hasTooManyMoves).toBe(true);
    });
});
