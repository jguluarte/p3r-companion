import { describe, expect, test } from "vitest";

import { MAX_LEVEL, TIME_OF_DAY } from "@constants";
import { Game } from "@js/core/game.svelte.js";
import * as fixture from "@js/persona/test/fixtures.js";
import { dlcWithId } from "@js/dlc/dlc.js";
import { Persona } from "@js/persona/persona.js";
import { Timeline } from "@js/schedule/timeline.js";
import { SaveFile } from "@js/core/storage.svelte.js";
import { fool, chariot } from "@js/arcana/test/fixtures.js";
import { loadSkillsFromYAML } from "@js/skill/skill.svelte.js";
import { loadPersonasFromYAML } from "@js/persona/persona.svelte.js";
import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";
import {
    kazushi,
    april21,
    april22,
    foolRank1,
    foolRank2,
    stayAwake,
    reachLevel,
    april21WithPersonas,
    havePixieAndNekomata,
    multiAnswerActivity,
} from "@js/schedule/test/fixtures.js";

const everySkill = await loadSkillsFromYAML();
const everyPersona = await loadPersonasFromYAML();
const arcanaChart = await loadArcanaChartFromYAML();

const createGameAtLevel = (level, gameData) => {
    const saveFile = new SaveFile({ save: { player_level: level } });

    return new Game({ ...gameData, saveFile });
};

const createGame = (gameData) => createGameAtLevel(MAX_LEVEL, gameData);

describe("the game's DLC", () => {
    test("are every DLC in dlc.yaml", () => {
        const game = new Game();

        expect(game.allDLC).toHaveLength(3);
    });

    test("aren't every one owned while a DLC is unowned", () => {
        const game = new Game();

        game.dlc.add(dlcWithId("p5r-1"));

        expect(game.hasEveryDLC).toBe(false);
    });

    test("are every one owned once each is added", () => {
        const game = new Game();

        game.allDLC.forEach((dlc) => game.dlc.add(dlc));

        expect(game.hasEveryDLC).toBe(true);
    });

    test("are every one owned with all owned", () => {
        const game = new Game();

        game.dlc.hasAll = true;

        expect(game.hasEveryDLC).toBe(true);
    });
});

describe("a bond's rank in the game", () => {
    test("is 0 while none of its rank-ups is completed", () => {
        const game = new Game({ bondRankUps: [foolRank1] });

        expect(game.bond("fool")).toBe(0);
    });

    test("is the rank of its highest completed rank-up", () => {
        const game = new Game({ bondRankUps: [foolRank1, foolRank2] });

        game.activities.complete(foolRank1);
        game.activities.complete(foolRank2);

        expect(game.bond("fool")).toBe(2);
    });

    test("stays when another bond's rank-up is completed", () => {
        const game = new Game({ bondRankUps: [foolRank1, kazushi] });

        game.activities.complete(foolRank1);
        game.activities.complete(kazushi);

        expect(game.bond("fool")).toBe(1);
    });

    test("is the rank reached in the game's save", () => {
        const saveFile = new SaveFile({ save: { log: [foolRank1.id] } });
        const game = new Game({ bondRankUps: [foolRank1], saveFile });

        expect(game.bond("fool")).toBe(1);
    });

    test("is 0 for a bond the Schedule has no rank-ups for", () => {
        const game = new Game({ bondRankUps: [foolRank1] });

        expect(game.bond("chariot")).toBe(0);
    });
});

describe("the game's Personas", () => {
    const { jackFrost, arsene, blackFrostAtFool2 } = fixture;
    const personas = [jackFrost, arsene, blackFrostAtFool2];
    const bondRankUps = [foolRank1, foolRank2];

    test("leave out those that need a DLC or a bond", () => {
        const game = createGame({ personas, bondRankUps });

        expect(game.personas).toEqual([jackFrost]);
    });

    test("hold a DLC's Personas once the DLC is added", () => {
        const game = createGame({ personas, bondRankUps });

        game.dlc.add(dlcWithId("p5r-1"));

        expect(game.personas).toEqual([jackFrost, arsene]);
    });

    test("leave out a bond's Persona below the rank it needs", () => {
        const game = createGame({ personas, bondRankUps });

        game.activities.complete(foolRank1);

        expect(game.personas).toEqual([jackFrost]);
    });

    test("hold a bond's Persona once the bond reaches its rank", () => {
        const game = createGame({ personas, bondRankUps });

        game.activities.complete(foolRank2);

        expect(game.personas).toEqual([jackFrost, blackFrostAtFool2]);
    });
});

describe("the game's Personas with all Personas shown", () => {
    const { jackFrost, arsene, blackFrostAtFool2 } = fixture;
    const personas = [jackFrost, arsene, blackFrostAtFool2];

    test("hold every Persona except an unowned DLC's", () => {
        const game = new Game({ personas });

        game.settings.spoilers.shouldShowAllPersonas = true;

        expect(game.personas).toEqual([jackFrost, blackFrostAtFool2]);
    });

    test("hold a DLC's Personas once the DLC is added", () => {
        const game = new Game({ personas });

        game.settings.spoilers.shouldShowAllPersonas = true;
        game.dlc.add(dlcWithId("p5r-1"));

        expect(game.personas).toEqual([jackFrost, arsene, blackFrostAtFool2]);
    });
});

describe("the game's Personas with DLC Personas shown", () => {
    const { jackFrost, arsene, blackFrostAtFool2 } = fixture;
    const personas = [jackFrost, arsene, blackFrostAtFool2];

    test("hold an unowned DLC's Personas", () => {
        const game = createGame({ personas });

        game.settings.spoilers.shouldShowDLCPersonas = true;

        expect(game.personas).toEqual([jackFrost, arsene]);
    });

    test("hold every Persona with all Personas shown", () => {
        const game = createGame({ personas });

        game.settings.spoilers.shouldShowDLCPersonas = true;
        game.settings.spoilers.shouldShowAllPersonas = true;

        expect(game.personas).toEqual([jackFrost, arsene, blackFrostAtFool2]);
    });
});

describe("the game's Personas for the player's level", () => {
    const { pixie, jackFrost } = fixture;
    const personas = [pixie, jackFrost];

    test("leave out a Persona above level 1 in a new game", () => {
        const game = new Game({ personas: [pixie] });

        expect(game.personas).toEqual([]);
    });

    test("hold a Persona at the player's level", () => {
        const game = createGameAtLevel(8, { personas });

        expect(game.personas).toEqual([pixie, jackFrost]);
    });

    test("leave out a Persona above the player's level", () => {
        const game = createGameAtLevel(7, { personas });

        expect(game.personas).toEqual([pixie]);
    });

    test("hold a DLC's Persona above the player's level", () => {
        const { arsene } = fixture;
        const game = createGameAtLevel(7, { personas: [arsene] });

        game.dlc.add(dlcWithId("p5r-1"));

        expect(game.personas).toEqual([arsene]);
    });

    test("hold every level's with all Personas shown", () => {
        const game = createGameAtLevel(7, { personas });

        game.settings.spoilers.shouldShowAllPersonas = true;

        expect(game.personas).toEqual([pixie, jackFrost]);
    });
});

describe("a Persona the player can register", () => {
    const { jackFrost } = fixture;

    test("is at the player's level", () => {
        const game = createGameAtLevel(8);

        expect(game.canRegister(jackFrost)).toBe(true);
    });

    test("isn't above the player's level", () => {
        const game = createGameAtLevel(7);

        expect(game.canRegister(jackFrost)).toBe(false);
    });
});

describe("a Persona the player can fuse", () => {
    const { jackFrost } = fixture;

    test("is at the player's level", () => {
        const game = createGameAtLevel(8);

        expect(game.canFuse(jackFrost)).toBe(true);
    });

    test("isn't above the player's level, even registered", () => {
        const game = createGameAtLevel(7);

        game.compendium.register(jackFrost);

        expect(game.canFuse(jackFrost)).toBe(false);
    });

    test("is at any level with all Personas shown", () => {
        const game = createGameAtLevel(7);

        game.settings.spoilers.shouldShowAllPersonas = true;

        expect(game.canFuse(jackFrost)).toBe(true);
    });

    test("is at any level with everything shown", () => {
        const game = createGameAtLevel(7);

        game.settings.spoilers.shouldShowAll = true;

        expect(game.canFuse(jackFrost)).toBe(true);
    });
});

describe("a Persona the player can fuse with", () => {
    const { jackFrost } = fixture;

    test("is at the player's level", () => {
        const game = createGameAtLevel(8);

        expect(game.canFuseWith(jackFrost)).toBe(true);
    });

    test("isn't above the player's level while not registered", () => {
        const game = createGameAtLevel(7);

        expect(game.canFuseWith(jackFrost)).toBe(false);
    });

    test("is above the player's level once registered", () => {
        const game = createGameAtLevel(7);

        game.compendium.register(jackFrost);

        expect(game.canFuseWith(jackFrost)).toBe(true);
    });

    test("is at any level with all Personas shown", () => {
        const game = createGameAtLevel(7);

        game.settings.spoilers.shouldShowAllPersonas = true;

        expect(game.canFuseWith(jackFrost)).toBe(true);
    });
});

describe("a recipe the player has the partner for", () => {
    const { omoikane, jackFrost } = fixture;
    const recipe = { partner: omoikane, result: jackFrost };

    test("has its partner registered", () => {
        const game = createGame();

        game.compendium.register(omoikane);

        expect(game.hasPartner(recipe)).toBe(true);
    });

    test("isn't one with its partner not registered", () => {
        const game = createGame();

        expect(game.hasPartner(recipe)).toBe(false);
    });

    test("is any with all Personas shown", () => {
        const game = createGame();

        game.settings.spoilers.shouldShowAllPersonas = true;

        expect(game.hasPartner(recipe)).toBe(true);
    });
});

describe("the recipes using a Persona with an unmet prerequisite", () => {
    test("hold each partner with their result", () => {
        const { raw, omoikane, jackFrost } = fixture;
        const prerequisite = { activity: reachLevel.id };
        const locked = Persona.fromYAML({ ...raw.pixie, prerequisite });
        const personas = [locked, omoikane, jackFrost];
        const game = createGame({ personas, arcanaChart });

        expect(game.compendium.recipesUsing(locked)).toEqual([
            { partner: omoikane, result: jackFrost },
        ]);
    });
});

describe("fusion with a result above the player's level", () => {
    const { pixie, nekomata, omoikane, jackFrost } = fixture;
    const personas = [pixie, nekomata, omoikane, jackFrost];

    test("keeps the formula for the result", () => {
        const game = createGameAtLevel(7, { personas, arcanaChart });

        expect(game.compendium.formulaFor(jackFrost)).toEqual([
            [pixie, omoikane],
        ]);
    });

    test("keeps the recipes using an ingredient", () => {
        const game = createGameAtLevel(7, { personas, arcanaChart });

        game.compendium.register(omoikane);

        expect(game.compendium.recipesUsing(pixie)).toEqual([
            { partner: omoikane, result: jackFrost },
        ]);
    });
});

const createBlackFrost = (prerequisite) => {
    return Persona.fromYAML({ ...fixture.raw.blackFrost, prerequisite });
};

describe("the formula for a Persona with an unmet prerequisite", () => {
    const { raw, pixie, omoikane, jackFrost, jackOLantern } = fixture;
    const prerequisite = { activity: reachLevel.id };

    test("holds its pairs while its activity isn't completed", () => {
        const locked = Persona.fromYAML({ ...raw.jackFrost, prerequisite });
        const personas = [pixie, omoikane, locked];
        const game = createGame({ personas, arcanaChart });

        expect(game.compendium.formulaFor(locked)).toEqual([[pixie, omoikane]]);
    });

    test("holds its pairs while a bond is below the rank it needs", () => {
        const atFool2 = { bonds: { fool: 2 } };
        const entry = { ...raw.jackFrost, prerequisite: atFool2 };
        const locked = Persona.fromYAML(entry);
        const personas = [pixie, omoikane, locked];
        const game = createGame({ personas, arcanaChart });

        expect(game.compendium.formulaFor(locked)).toEqual([[pixie, omoikane]]);
    });

    test("leaves out a pair that makes an unlocked Persona", () => {
        const locked = Persona.fromYAML({ ...raw.jackOLantern, prerequisite });
        const personas = [pixie, omoikane, jackFrost, locked];
        const game = createGame({ personas, arcanaChart });

        expect(game.compendium.formulaFor(locked)).toEqual([]);
    });

    test("leaves an unlocked Persona's pairs as they are", () => {
        const locked = Persona.fromYAML({ ...raw.jackFrost, prerequisite });
        const personas = [pixie, omoikane, locked, jackOLantern];
        const game = createGame({ personas, arcanaChart });

        expect(game.compendium.formulaFor(jackOLantern)).toEqual([
            [pixie, omoikane],
        ]);
    });
});

describe("the game's Personas that need an activity", () => {
    test("leave out a Persona until its activity is completed", () => {
        const blackFrost = createBlackFrost({ activity: reachLevel.id });
        const game = createGame({ personas: [blackFrost] });

        expect(game.personas).toEqual([]);
    });

    test("hold a Persona once its activity is completed", () => {
        const blackFrost = createBlackFrost({ activity: reachLevel.id });
        const game = createGame({ personas: [blackFrost] });

        game.activities.complete(reachLevel);

        expect(game.personas).toEqual([blackFrost]);
    });

    test("leave out a Persona with one of its two activities completed", () => {
        const activity = [reachLevel.id, stayAwake.id];
        const blackFrost = createBlackFrost({ activity });
        const game = createGame({ personas: [blackFrost] });

        game.activities.complete(reachLevel);

        expect(game.personas).toEqual([]);
    });

    test("leave out a Persona below its rank, its activity completed", () => {
        const prerequisite = { activity: reachLevel.id, bonds: { fool: 2 } };
        const blackFrost = createBlackFrost(prerequisite);
        const game = createGame({ personas: [blackFrost] });

        game.activities.complete(reachLevel);

        expect(game.personas).toEqual([]);
    });
});

describe("the game's skills", () => {
    const agi = everySkill.get("Agi");
    const cadenza = everySkill.get("Cadenza");
    const skills = [agi, cadenza];

    const orpheus = everyPersona.get("Orpheus");
    const apsaras = everyPersona.get("Apsaras");
    const theurgyTutorial = { id: "6-13_dark-hour_tartarus" };

    test("leave out a Theurgy with neither of its Personas registered", () => {
        const game = new Game({ skills });

        game.activities.complete(theurgyTutorial);
        game.compendium.unregister(orpheus);

        expect(game.skills).toEqual([agi]);
    });

    test("leave out a Theurgy with one of its Personas registered", () => {
        const game = new Game({ skills });

        game.activities.complete(theurgyTutorial);
        game.compendium.register(orpheus);

        expect(game.skills).toEqual([agi]);
    });

    test("leave out a Theurgy until the Theurgy tutorial is completed", () => {
        const game = new Game({ skills });

        game.compendium.register(orpheus);
        game.compendium.register(apsaras);

        expect(game.skills).toEqual([agi]);
    });

    test("hold a Theurgy once its prerequisites are met", () => {
        const game = new Game({ skills });

        game.activities.complete(theurgyTutorial);
        game.compendium.register(orpheus);
        game.compendium.register(apsaras);

        expect(game.skills).toEqual([agi, cadenza]);
    });

    test("hold every skill with all Personas shown", () => {
        const game = new Game({ skills });

        game.settings.spoilers.shouldShowAllPersonas = true;

        expect(game.skills).toEqual([agi, cadenza]);
    });
});

describe("the game's compendium", () => {
    const { raw, pixie, jackFrost } = fixture;
    const prerequisite = { activity: reachLevel.id };
    const omoikane = Persona.fromYAML({ ...raw.omoikane, prerequisite });
    const personas = [pixie, omoikane, jackFrost];

    test("leaves out a recipe with a Persona the game doesn't have", () => {
        const game = new Game({ personas, arcanaChart });

        expect(game.compendium.formulaFor(jackFrost)).toEqual([]);
    });

    test("holds a recipe once the game has its Personas", () => {
        const game = new Game({ personas, arcanaChart });

        game.activities.complete(reachLevel);

        expect(game.compendium.formulaFor(jackFrost)).toEqual([
            [pixie, omoikane],
        ]);
    });
});

describe("a DLC's Personas in the game's compendium", () => {
    const { jackFrost, arsene } = fixture;
    const personas = [jackFrost, arsene];
    const p5r = dlcWithId("p5r-1");

    test("are registered once the DLC is added", () => {
        const game = new Game({ personas });

        game.dlc.add(p5r);

        expect(game.compendium.has(arsene)).toBe(true);
    });

    test("aren't registered by showing DLC Personas", () => {
        const game = new Game({ personas });

        game.settings.spoilers.shouldShowDLCPersonas = true;

        expect(game.compendium.has(arsene)).toBe(false);
    });

    test("are left out of what the save writes", () => {
        const game = new Game({ personas });

        game.dlc.add(p5r);

        expect(game.compendium.personas).toEqual(["Orpheus"]);
    });
});

describe("a Persona's unmet prerequisites in the game", () => {
    const bondRankUps = [foolRank1, foolRank2];

    test("name the level of a Persona above the player's", () => {
        const game = createGameAtLevel(7);

        const unmet = game.unmetPrerequisites(fixture.jackFrost);

        expect(unmet).toEqual({ level: 8 });
    });

    test("name a DLC not owned", () => {
        const game = new Game();

        const unmet = game.unmetPrerequisites(fixture.arsene);

        expect(unmet).toEqual({ dlc: "p5r-1" });
    });

    test("name an activity not completed", () => {
        const blackFrost = createBlackFrost({ activity: reachLevel.id });
        const game = createGame();

        const unmet = game.unmetPrerequisites(blackFrost);

        expect(unmet).toEqual({ activity: [reachLevel.id] });
    });

    test("name both activities while one of the two is completed", () => {
        const activity = [reachLevel.id, stayAwake.id];
        const blackFrost = createBlackFrost({ activity });
        const game = createGame();

        game.activities.complete(reachLevel);

        const unmet = game.unmetPrerequisites(blackFrost);

        expect(unmet).toEqual({ activity });
    });

    test("name a bond below the rank it needs", () => {
        const game = createGame({ bondRankUps });

        game.activities.complete(foolRank1);

        const unmet = game.unmetPrerequisites(fixture.blackFrostAtFool2);

        expect(unmet).toEqual({ bonds: { fool: 2 } });
    });

    test("leave out a met prerequisite, naming the rest", () => {
        const prerequisite = { activity: reachLevel.id, bonds: { fool: 2 } };
        const blackFrost = createBlackFrost(prerequisite);
        const game = createGame({ bondRankUps });

        game.activities.complete(reachLevel);

        const unmet = game.unmetPrerequisites(blackFrost);

        expect(unmet).toEqual({ bonds: { fool: 2 } });
    });

    test("are none once every prerequisite is met", () => {
        const game = createGame({ bondRankUps });

        game.activities.complete(foolRank2);

        const unmet = game.unmetPrerequisites(fixture.blackFrostAtFool2);

        expect(unmet).toEqual({});
    });
});

describe("a bond in the game", () => {
    const bondRankUps = [foolRank1];

    test("is unavailable while none of its rank-ups is completed", () => {
        const game = new Game({ bondRankUps });

        expect(game.hasBond("fool")).toBeFalsy();
    });

    test("is available once its rank 1 is completed", () => {
        const game = new Game({ bondRankUps });

        game.activities.complete(foolRank1);

        expect(game.hasBond("fool")).toBeTruthy();
    });

    test("is available with all Social Bonds shown", () => {
        const game = new Game({ bondRankUps });

        game.settings.spoilers.shouldShowAllSocial = true;

        expect(game.hasBond("fool")).toBeTruthy();
    });
});

describe("the game's Social Bonds", () => {
    const arcana = [fool, chariot];
    const bondRankUps = [foolRank1, kazushi];

    test("are none in a new game", () => {
        const game = new Game({ arcana, bondRankUps });

        expect(game.socialBonds).toEqual([]);
    });

    test("are the Arcana whose rank 1 is completed", () => {
        const game = new Game({ arcana, bondRankUps });

        game.activities.complete(foolRank1);

        expect(game.socialBonds).toEqual([fool]);
    });

    test("are every Arcana with all Social Bonds shown", () => {
        const game = new Game({ arcana, bondRankUps });

        game.settings.spoilers.shouldShowAllSocial = true;

        expect(game.socialBonds).toEqual([fool, chariot]);
    });
});

describe("the game's date and time of day", () => {
    const { activities: schedule } = new Timeline([april21, april22]);
    const [firstActivity] = schedule;
    const lastActivity = schedule.at(-1);

    test("start at the first activity", () => {
        const game = new Game({ schedule });

        expect(game.date).toEqual(new Date(2009, 3, 21));
        expect(game.timeOfDay).toBe(TIME_OF_DAY.afternoon);
    });

    test("move to the next activity once the first is completed", () => {
        const game = new Game({ schedule });

        game.activities.complete(firstActivity);

        expect(game.date).toEqual(new Date(2009, 3, 21));
        expect(game.timeOfDay).toBe(TIME_OF_DAY.dark_hour);
    });

    test("stay on the earliest activity not completed", () => {
        const game = new Game({ schedule });

        game.activities.complete(lastActivity);

        expect(game.date).toEqual(new Date(2009, 3, 21));
        expect(game.timeOfDay).toBe(TIME_OF_DAY.afternoon);
    });

    test("stay on the last activity once every one is completed", () => {
        const game = new Game({ schedule });

        schedule.forEach((activity) => game.activities.complete(activity));

        expect(game.date).toEqual(new Date(2009, 3, 22));
        expect(game.timeOfDay).toBe(TIME_OF_DAY.evening);
    });

    test("follow the game's save", () => {
        const saveFile = new SaveFile({ save: { log: [firstActivity.id] } });
        const game = new Game({ schedule, saveFile });

        expect(game.date).toEqual(new Date(2009, 3, 21));
        expect(game.timeOfDay).toBe(TIME_OF_DAY.dark_hour);
    });
});

describe("an activity the game has reached", () => {
    const { activities: schedule } = new Timeline([april21, april22]);
    const [stayAwake, , reachLevel] = april21.activities;

    test("is at the game's time of day", () => {
        const game = new Game({ schedule });

        expect(game.hasReached(stayAwake)).toBe(true);
    });

    test("is listed later at the game's time of day", () => {
        const game = new Game({ schedule });

        game.activities.complete(stayAwake);

        expect(game.hasReached(reachLevel)).toBe(true);
    });

    test("is at an earlier time of the game's day", () => {
        const game = new Game({ schedule });

        game.activities.complete(stayAwake);

        expect(game.hasReached(stayAwake)).toBe(true);
    });

    test("is on a day before the game's", () => {
        const game = new Game({ schedule });

        april21.activities.forEach((activity) =>
            game.activities.complete(activity),
        );

        expect(game.hasReached(stayAwake)).toBe(true);
    });
});

describe("an activity the game hasn't reached", () => {
    const { activities: schedule } = new Timeline([april21, april22]);
    const [, reachFloor] = april21.activities;
    const [karaokeSolo] = april22.activities;

    test("is at a later time of the game's day", () => {
        const game = new Game({ schedule });

        expect(game.hasReached(reachFloor)).toBe(false);
    });

    test("is on a day after the game's", () => {
        const game = new Game({ schedule });

        expect(game.hasReached(karaokeSolo)).toBe(false);
    });
});

describe("an activity listing Personas, in the game", () => {
    const { pixie, nekomata } = fixture;

    test("is completed once every Persona it lists is registered", () => {
        const game = new Game();

        game.compendium.register(pixie);
        game.compendium.register(nekomata);

        expect(game.isCompleted(havePixieAndNekomata)).toBe(true);
    });

    test("isn't completed while one of its Personas isn't registered", () => {
        const game = new Game();

        game.compendium.register(pixie);

        expect(game.isCompleted(havePixieAndNekomata)).toBe(false);
    });

    test("isn't completed by being marked completed in the save", () => {
        const game = new Game();

        game.activities.complete(havePixieAndNekomata);

        expect(game.isCompleted(havePixieAndNekomata)).toBe(false);
    });
});

describe("the game's date on a day listing Personas", () => {
    const { pixie, nekomata } = fixture;
    const days = [april21WithPersonas, april22];
    const { activities: schedule } = new Timeline(days);

    const { activities } = april21WithPersonas;
    const otherActivities = activities.filter(({ personas }) => !personas);

    test("moves past the day once its Personas are all registered", () => {
        const game = new Game({ schedule });

        otherActivities.forEach((activity) =>
            game.activities.complete(activity),
        );
        game.compendium.register(pixie);
        game.compendium.register(nekomata);

        expect(game.date).toEqual(new Date(2009, 3, 22));
    });

    test("stays on the day while one of its Personas isn't registered", () => {
        const game = new Game({ schedule });

        otherActivities.forEach((activity) =>
            game.activities.complete(activity),
        );
        game.compendium.register(pixie);

        expect(game.date).toEqual(new Date(2009, 3, 21));
    });
});

describe("an answer in the game", () => {
    test("is given where the game's save holds it", () => {
        const [answer] = multiAnswerActivity.answers;
        const saveFile = new SaveFile({ save: { given_answers: [answer.id] } });
        const game = new Game({ saveFile });

        expect(game.answers.isGiven(answer)).toBe(true);
    });
});
