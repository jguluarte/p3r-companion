import { beforeEach, describe, expect, test } from "vitest";

import { STAT } from "@constants";
import { jackFrost } from "@js/persona/test/fixtures.js";
import { PersonaCopy } from "@js/persona/copy.svelte.js";

describe("a copy's level", () => {
    let registered;
    let copy;
    let versions;

    beforeEach(() => {
        registered = PersonaCopy.fromDefault(jackFrost);
        copy = new PersonaCopy(registered.saved);
        versions = { persona: jackFrost, registered };
    });

    describe("raised", () => {
        test("is the new level", () => {
            copy.changeLevel(9, versions);

            expect(copy.level).toBe(9);
        });

        test("learns the move of the level it reaches", () => {
            copy.changeLevel(10, versions);

            expect(copy.moves).toEqual(["Bufu", "Pulinpa", "Mabufu"]);
        });

        test("learns every move it passes", () => {
            copy.changeLevel(12, versions);

            expect(copy.moves).toEqual([
                "Bufu",
                "Pulinpa",
                "Mabufu",
                "Sonic Punch",
                "Freeze Boost",
            ]);
        });

        test("leaves out a move forgotten at a lower level", () => {
            copy.changeLevel(10, versions);
            copy.forget("Mabufu");

            copy.changeLevel(11, versions);

            expect(copy.moves).toEqual(["Bufu", "Pulinpa", "Sonic Punch"]);
        });

        test("learns a move it already knows only once", () => {
            copy.learn("Mabufu");

            copy.changeLevel(10, versions);

            expect(copy.moves).toEqual(["Bufu", "Pulinpa", "Mabufu"]);
        });

        test("learns a move there's no space for", () => {
            const others = ["Dia", "Zio", "Agi", "Garu", "Kouha", "Eiha"];

            others.forEach((move) => copy.learn(move));
            copy.changeLevel(10, versions);

            expect(copy.moves).toHaveLength(9);
            expect(copy.knows("Mabufu")).toBe(true);
        });
    });

    describe("lowered", () => {
        test("is the new level", () => {
            copy.changeLevel(12, versions);
            copy.changeLevel(9, versions);

            expect(copy.level).toBe(9);
        });

        test("forgets each move it goes back past", () => {
            copy.changeLevel(12, versions);
            copy.changeLevel(10, versions);

            expect(copy.moves).toEqual(["Bufu", "Pulinpa", "Mabufu"]);
        });

        test("keeps a move the registered version has", () => {
            registered.learn("Sonic Punch");
            copy.changeLevel(12, versions);

            copy.changeLevel(8, versions);

            expect(copy.moves).toEqual(["Bufu", "Pulinpa", "Sonic Punch"]);
        });

        test("keeps a move the Persona doesn't learn by level", () => {
            copy.changeLevel(10, versions);
            copy.learn("Dia");

            copy.changeLevel(8, versions);

            expect(copy.moves).toEqual(["Bufu", "Pulinpa", "Dia"]);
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
