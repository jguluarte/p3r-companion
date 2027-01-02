import {
    afterEach,
    beforeAll,
    beforeEach,
    describe,
    expect,
    test,
    vi,
} from "vitest";
import {
    cleanup,
    fireEvent,
    render,
    screen,
    within,
} from "@testing-library/svelte";
import { tick } from "svelte";

import {
    AFFINITY,
    ELEMENT,
    MAX_LEVEL,
    RESISTIBLE_ELEMENT,
    SKILL_TYPE,
    STAT,
} from "@constants";
import { dlcWithId } from "@js/dlc/dlc.js";
import { Game } from "@js/core/game.svelte.js";
import { Persona } from "@js/persona/persona.js";
import { PersonaCopy } from "@js/persona/copy.svelte.js";
import * as fixture from "@js/persona/test/fixtures.js";
import * as schedule from "@js/schedule/test/fixtures.js";
import { loadSkillsFromYAML } from "@js/skill/skill.svelte.js";
import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

import PersonaDetail from "@components/personas/PersonaDetail.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

const personas = [
    fixture.pixie,
    fixture.silky,
    fixture.omoikane,
    fixture.jackFrost,
    fixture.jackOLantern,
    fixture.kingFrost,
    fixture.blackFrost,
    fixture.arsene,
];

const battle = { name: "Battle" };
const fusion = { name: "Fusion" };
const fuseMe = { name: "Fuse me" };
const asAComponent = { name: "As a component" };

const filledCard = { name: "Registered" };
const emptySlot = { name: "Not registered" };

let arcanaChart;

beforeAll(() => (page.data.personas = fixture.personas));
beforeAll(async () => (page.data.skills = await loadSkillsFromYAML()));
beforeAll(async () => (arcanaChart = await loadArcanaChartFromYAML()));
beforeEach(() => (page.data.game = new Game({ personas, arcanaChart })));
beforeEach(() => (page.data.game.player.level = MAX_LEVEL));
beforeEach(() => setWideLayout(false));

afterEach(cleanup);
afterEach(() => vi.unstubAllGlobals());

function setWideLayout(matches) {
    const query = { matches, addEventListener() {}, removeEventListener() {} };

    vi.stubGlobal("matchMedia", () => query);
}

function renderPage(persona) {
    return render(PersonaDetail, { props: { persona } });
}

function renderDetail(persona) {
    const { container } = renderPage(persona);

    return container.querySelector("persona");
}

async function renderFusion(persona) {
    const detail = renderDetail(persona);

    await chooseTab(fusion);

    return detail;
}

async function renderRecipes(persona) {
    await renderFusion(persona);

    return screen.getByRole("tabpanel", fuseMe);
}

async function renderPrerequisites(persona) {
    await renderFusion(persona);

    return screen.getByRole("tabpanel", fusion);
}

async function renderRecipesUsing(persona) {
    await renderFusion(persona);

    await chooseTab(asAComponent);

    return screen.getByRole("tabpanel", asAComponent);
}

function chooseTab(tab) {
    return fireEvent.click(screen.getByRole("tab", tab));
}

function press(name) {
    return fireEvent.click(screen.getByRole("button", { name }));
}

function search(panel, text) {
    const filter = within(panel).getByRole("searchbox");

    return fireEvent.input(filter, { target: { value: text } });
}

function listRecipes(panel) {
    const rows = panel.querySelectorAll("pair, fusion");

    return [...rows].map(listNames);
}

function register(...registered) {
    const { compendium } = page.data.game;

    registered.forEach((persona) => compendium.register(persona));
}

function listNames(element) {
    const links = within(element).queryAllByRole("link");

    return links.map((link) => link.textContent);
}

function statLabel(persona, stat) {
    return `${stat}: ${persona.stats.get(stat)}`;
}

function renderStat(persona, stat) {
    const detail = within(renderDetail(persona));

    return detail.getByRole("img", { name: statLabel(persona, stat) });
}

function affinityLabel(element, affinity) {
    return `${element}: ${affinity}`;
}

function renderMoves(persona) {
    renderDetail(persona);

    const moves = screen.getByRole("list", { name: "Moves" });

    return within(moves).getAllByRole("listitem");
}

describe("a Persona's detail", () => {
    test("is headed by the Persona's name", () => {
        const header = renderDetail(fixture.jackFrost).querySelector("header");
        const name = header.querySelector("name");

        expect(name.textContent).toBe(fixture.jackFrost.name);
    });

    test("is headed by the Persona's Arcana", () => {
        const header = renderDetail(fixture.jackFrost).querySelector("header");
        const arcana = fixture.jackFrost.arcana;

        expect(within(header).getByText(arcana)).toBeTruthy();
    });

    test("is headed by the Persona's level", () => {
        const header = renderDetail(fixture.jackFrost).querySelector("header");

        expect(within(header).getByText(fixture.jackFrost.level)).toBeTruthy();
    });

    test("carries the Persona's Arcana for the stylesheet to colour", () => {
        const detail = renderDetail(fixture.jackFrost);

        expect(detail.dataset.arcana).toBe(fixture.jackFrost.arcana);
    });
});

describe("a Persona's panels", () => {
    test("open on Battle", () => {
        renderDetail(fixture.jackFrost);

        expect(screen.getByRole("tabpanel", battle)).toBeTruthy();
        expect(screen.queryByRole("tabpanel", fusion)).toBeNull();
    });

    test("show Fusion once its tab is chosen, and hide Battle", async () => {
        renderDetail(fixture.jackFrost);

        await chooseTab(fusion);

        expect(screen.getByRole("tabpanel", fusion)).toBeTruthy();
        expect(screen.queryByRole("tabpanel", battle)).toBeNull();
    });

    test("show Battle again once its tab is chosen, and hide Fusion", async () => {
        renderDetail(fixture.jackFrost);

        await chooseTab(fusion);
        await chooseTab(battle);

        expect(screen.getByRole("tabpanel", battle)).toBeTruthy();
        expect(screen.queryByRole("tabpanel", fusion)).toBeNull();
    });

    test("mark the chosen tab as selected", async () => {
        renderDetail(fixture.jackFrost);

        await chooseTab(fusion);

        const tab = screen.getByRole("tab", fusion);

        expect(tab.getAttribute("aria-selected")).toBe("true");
    });

    test("open the next Persona's Battle at its top", async () => {
        const { rerender } = renderPage(fixture.jackFrost);

        screen.getByRole("tabpanel", battle).scrollTop = 100;
        await rerender({ persona: fixture.omoikane });

        expect(screen.getByRole("tabpanel", battle).scrollTop).toBe(0);
    });

    test("leave the tabs off for a DLC Persona", () => {
        renderDetail(fixture.arsene);

        expect(screen.queryByRole("tab")).toBeNull();
        expect(screen.queryByRole("tabpanel")).toBeNull();
    });
});

describe("a Persona's stats", () => {
    test("are shown once, on the Persona's card, in the wide layout", () => {
        setWideLayout(true);

        const detail = renderDetail(fixture.jackFrost);
        const stats = detail.querySelectorAll("stats");

        expect(stats).toHaveLength(1);
        expect(stats[0].parentElement.tagName).toBe("IDENTITY");
    });

    test("are shown once, in the Battle panel, outside the wide layout", () => {
        const detail = renderDetail(fixture.jackFrost);
        const stats = detail.querySelectorAll("stats");

        expect(stats).toHaveLength(1);
        expect(stats[0].parentElement.tagName).toBe("BATTLE");
    });

    test("show a stat's acronym", () => {
        const magic = renderStat(fixture.jackFrost, STAT.magic);

        expect(within(magic).getByText("ma")).toBeTruthy();
    });

    test("show a stat's value", () => {
        const magic = renderStat(fixture.jackFrost, STAT.magic);
        const value = fixture.jackFrost.stats.get(STAT.magic);

        expect(within(magic).getByText(value)).toBeTruthy();
    });

    test("light a bar for its share of the highest rounded up to ten", () => {
        const luck = renderStat(fixture.blackFrost, STAT.luck);

        expect(luck.querySelectorAll("segment")).toHaveLength(10);
        expect(luck.querySelectorAll("segment.lit")).toHaveLength(5);
    });

    test("light a segment the stat reaches only part of", () => {
        const agility = renderStat(fixture.blackFrost, STAT.agility);

        expect(agility.querySelectorAll("segment.lit")).toHaveLength(7);
    });

    test("mark the highest", () => {
        const magic = renderStat(fixture.jackFrost, STAT.magic);

        expect(magic.classList.contains("highest")).toBe(true);
    });

    test("leave a lower stat unmarked", () => {
        const strength = renderStat(fixture.jackFrost, STAT.strength);

        expect(strength.classList.contains("highest")).toBe(false);
    });
});

describe("a Persona's affinities", () => {
    test("name its affinity to each element", () => {
        const persona = renderDetail(fixture.jackFrost);
        const row = persona.querySelector("elemental-affinities");
        const affinities = within(row);
        const elements = Object.values(RESISTIBLE_ELEMENT);
        const fireWeak = affinityLabel(ELEMENT.fire, AFFINITY.weak);
        const iceNull = affinityLabel(ELEMENT.ice, AFFINITY.null);

        expect(affinities.getAllByRole("img")).toHaveLength(elements.length);
        expect(affinities.getByRole("img", { name: fireWeak })).toBeTruthy();
        expect(affinities.getByRole("img", { name: iceNull })).toBeTruthy();
    });

    test("show an element's name", () => {
        renderDetail(fixture.jackFrost);

        const label = affinityLabel(ELEMENT.fire, AFFINITY.weak);
        const fire = screen.getByRole("img", { name: label });

        expect(within(fire).getByText(ELEMENT.fire)).toBeTruthy();
    });

    test("show a weak affinity's name", () => {
        renderDetail(fixture.jackFrost);

        const label = affinityLabel(ELEMENT.fire, AFFINITY.weak);
        const fire = screen.getByRole("img", { name: label });

        expect(within(fire).getByText(AFFINITY.weak)).toBeTruthy();
    });

    test("show a resist affinity's name", () => {
        renderDetail(fixture.pixie);

        const label = affinityLabel(ELEMENT.elec, AFFINITY.resist);
        const elec = screen.getByRole("img", { name: label });

        expect(within(elec).getByText(AFFINITY.resist)).toBeTruthy();
    });

    test("show a null affinity's name", () => {
        renderDetail(fixture.jackFrost);

        const label = affinityLabel(ELEMENT.ice, AFFINITY.null);
        const ice = screen.getByRole("img", { name: label });

        expect(within(ice).getByText(AFFINITY.null)).toBeTruthy();
    });

    test("show a repel affinity's name", () => {
        renderDetail(fixture.blackFrost);

        const label = affinityLabel(ELEMENT.dark, AFFINITY.repel);
        const dark = screen.getByRole("img", { name: label });

        expect(within(dark).getByText(AFFINITY.repel)).toBeTruthy();
    });

    test("show a drain affinity's name", () => {
        renderDetail(fixture.blackFrost);

        const label = affinityLabel(ELEMENT.ice, AFFINITY.drain);
        const ice = screen.getByRole("img", { name: label });

        expect(within(ice).getByText(AFFINITY.drain)).toBeTruthy();
    });

    test("mark an element the data leaves unsaid as normal", () => {
        renderDetail(fixture.jackFrost);

        const label = affinityLabel(ELEMENT.slash, AFFINITY.normal);
        const slash = screen.getByRole("img", { name: label });

        expect(slash.dataset.affinity).toBe(AFFINITY.normal);
    });

    test("carry their affinity for the stylesheet to mark", () => {
        renderDetail(fixture.jackFrost);

        const label = affinityLabel(ELEMENT.ice, AFFINITY.null);
        const ice = screen.getByRole("img", { name: label });

        expect(ice.dataset.affinity).toBe(AFFINITY.null);
    });

    test("carry their element for the stylesheet to colour", () => {
        renderDetail(fixture.jackFrost);

        const label = affinityLabel(ELEMENT.ice, AFFINITY.null);
        const ice = screen.getByRole("img", { name: label });

        expect(ice.dataset.element).toBe(ELEMENT.ice);
    });
});

describe("a Persona's moves", () => {
    test("are headed by their columns: Lvl, Skill, Cost and Effect", () => {
        renderDetail(fixture.jackFrost);

        const moves = screen.getByRole("list", { name: "Moves" });
        const columns = moves.querySelector("columns").children;

        expect([...columns].map((column) => column.textContent)).toEqual([
            "Lvl",
            "Skill",
            "Cost",
            "Effect",
        ]);
    });

    test("are listed in the order it learns them", () => {
        const moves = renderMoves(fixture.jackFrost);

        expect(moves).toHaveLength(6);
        expect(within(moves[2]).getByText("Mabufu")).toBeTruthy();
    });

    test("show the level a move is learned at", () => {
        const mabufu = renderMoves(fixture.jackFrost)[2];

        expect(within(mabufu).getByText(10)).toBeTruthy();
    });

    test("say a move the Persona starts with is innate", () => {
        const bufu = renderMoves(fixture.jackFrost)[0];

        expect(within(bufu).getByText("Innate")).toBeTruthy();
    });

    test("are muted when learned at a level, and not when innate", () => {
        const moves = renderMoves(fixture.jackFrost);

        const muted = moves.filter((move) => move.matches(".unlearned"));
        const names = muted.map((move) => move.querySelector("name"));

        expect(names.map((name) => name.textContent)).toEqual([
            "Mabufu",
            "Sonic Punch",
            "Freeze Boost",
            "Ice Boost",
        ]);
    });

    test("show a move's type, cost and description", () => {
        const mabufu = within(renderMoves(fixture.jackFrost)[2]);
        const description = "Weak Ice damage to all foes, 10% chance of Freeze";

        expect(mabufu.getByText(SKILL_TYPE.ice)).toBeTruthy();
        expect(mabufu.getByText("10 SP")).toBeTruthy();
        expect(mabufu.getByText(description)).toBeTruthy();
    });

    test("carry a move's type for the stylesheet to colour", () => {
        const mabufu = renderMoves(fixture.jackFrost)[2];

        expect(mabufu.dataset.type).toBe(SKILL_TYPE.ice);
    });

    test("show no cost for a passive", () => {
        const freezeBoost = renderMoves(fixture.jackFrost)[4];

        expect(freezeBoost.querySelector("cost").textContent).toBe("");
    });
});

describe("a Persona's unmet prerequisites", () => {
    const createJackFrost = (prerequisite) => {
        return Persona.fromYAML({ ...fixture.raw.jackFrost, prerequisite });
    };

    const { reachLevel, stayAwake } = schedule;

    beforeEach(() => {
        const { raw } = schedule;

        page.data.timeline = schedule.createTimeline(
            raw.reachLevel,
            raw.stayAwake,
        );
    });

    test("show in the Fusion panel's place, with no fusion lists", async () => {
        const activity = reachLevel.id;

        const detail = await renderFusion(createJackFrost({ activity }));

        expect(detail.querySelector("prerequisites")).toBeTruthy();
        expect(detail.querySelector("fusions")).toBeNull();
    });

    test("sit behind the Fusion tab while Battle is chosen", () => {
        const activity = reachLevel.id;

        renderDetail(createJackFrost({ activity }));

        expect(screen.getByRole("tabpanel", battle)).toBeTruthy();
        expect(screen.queryByRole("tabpanel", fusion)).toBeNull();
    });

    test("give way to the fusion lists once every one is met", async () => {
        const activity = reachLevel.id;

        page.data.game.activities.complete(reachLevel);

        const detail = await renderFusion(createJackFrost({ activity }));

        expect(detail.querySelector("fusions")).toBeTruthy();
        expect(detail.querySelector("prerequisites")).toBeNull();
    });

    test("name an activity not completed, with its date and time", async () => {
        const activity = reachLevel.id;

        const panel = await renderPrerequisites(createJackFrost({ activity }));
        const prerequisites = within(panel);

        expect(prerequisites.getByText("Reach level 12")).toBeTruthy();
        expect(prerequisites.getByText("4/21")).toBeTruthy();
        expect(prerequisites.getByText("Evening")).toBeTruthy();
    });

    test("mark an activity already completed", async () => {
        const activity = [reachLevel.id, stayAwake.id];

        page.data.game.activities.complete(reachLevel);

        const panel = await renderPrerequisites(createJackFrost({ activity }));
        const prerequisite = within(panel).getByText("Reach level 12");

        expect(prerequisite.classList.contains("completed")).toBe(true);
    });

    test("leave an activity not completed unmarked", async () => {
        const activity = [reachLevel.id, stayAwake.id];

        page.data.game.activities.complete(reachLevel);

        const panel = await renderPrerequisites(createJackFrost({ activity }));
        const prerequisite = within(panel).getByText("Stay awake in class");

        expect(prerequisite.classList.contains("completed")).toBe(false);
    });

    test("name a level above the player's, with theirs", async () => {
        page.data.game.player.level = 5;

        const panel = await renderPrerequisites(fixture.jackFrost);

        expect(within(panel).getByText("Level 8, now 5")).toBeTruthy();
    });

    test("name a bond below its rank, with the rank it is at", async () => {
        const { foolRank1, foolRank2 } = schedule;
        const game = new Game({ bondRankUps: [foolRank1, foolRank2] });

        page.data.game = game;
        game.activities.complete(foolRank1);

        const panel = await renderPrerequisites(fixture.blackFrostAtFool2);
        const prerequisites = within(panel);

        expect(prerequisites.getByText("fool")).toBeTruthy();
        expect(prerequisites.getByText("rank 2, now 1")).toBeTruthy();
    });
});

describe("a Persona's heart item", () => {
    test("is shown in the header", () => {
        const header = renderDetail(fixture.jackFrost).querySelector("header");
        const heartItem = fixture.jackFrost.heartItem;

        expect(within(header).getByText(heartItem)).toBeTruthy();
    });

    test("is left off for a Persona without one", () => {
        const detail = renderDetail(fixture.omoikane);

        expect(detail.querySelector("heart-item")).toBeNull();
    });
});

describe("a Persona's registered state", () => {
    test("is shown by its card once the Persona is registered", () => {
        register(fixture.jackFrost);

        const header = renderDetail(fixture.jackFrost).querySelector("header");

        expect(within(header).getByRole("img", filledCard)).toBeTruthy();
    });

    test("is shown by its card until it is registered", () => {
        const header = renderDetail(fixture.jackFrost).querySelector("header");

        expect(within(header).getByRole("group", emptySlot)).toBeTruthy();
    });

    test("stands before the Persona's name, in its nameplate", () => {
        const header = renderDetail(fixture.jackFrost).querySelector("header");
        const nameplate = header.querySelector("nameplate");
        const card = within(header).getByRole("group", emptySlot);

        expect(nameplate.firstElementChild).toBe(card);
        expect(nameplate.querySelector("name").textContent).toBe(
            fixture.jackFrost.name,
        );
    });

    test("leads its name in the small screen title too", () => {
        const header = renderDetail(fixture.jackFrost).querySelector("header");
        const smallScreenTitle = header.querySelector("small-screen-title");
        const card = within(smallScreenTitle).getByRole("img", {
            ...emptySlot,
            hidden: true,
        });

        expect(smallScreenTitle.firstElementChild).toBe(card);
    });

    test("is read from its card alone, with no words printed", () => {
        const header = renderDetail(fixture.jackFrost).querySelector("header");

        expect(within(header).getAllByRole("group", emptySlot)).toHaveLength(1);
        expect(within(header).queryByText("Not registered")).toBeNull();
    });
});

describe("registering a Persona from its page", () => {
    test("asks first, naming the Persona", async () => {
        renderPage(fixture.jackFrost);

        await press("Jack Frost");

        const name = "Register Jack Frost?";
        const popup = screen.getByRole("dialog", { name });

        expect(popup.open).toBe(true);
        expect(page.data.game.compendium.has(fixture.jackFrost)).toBe(false);
    });

    test("fills its card in once confirmed", async () => {
        renderPage(fixture.jackFrost);

        await press("Jack Frost");
        await press("Register");

        expect(page.data.game.compendium.has(fixture.jackFrost)).toBe(true);
        expect(screen.getByRole("img", filledCard)).toBeTruthy();
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    test("registers nothing once cancelled", async () => {
        renderPage(fixture.jackFrost);

        await press("Jack Frost");
        await press("Cancel");

        expect(page.data.game.compendium.has(fixture.jackFrost)).toBe(false);
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    test("has nothing to press once the Persona is registered", () => {
        register(fixture.jackFrost);

        const header = renderDetail(fixture.jackFrost).querySelector("header");

        expect(within(header).queryByRole("button")).toBeNull();
    });
});

describe("editing a Persona's level", () => {
    afterEach(() => localStorage.clear());

    const openLevel = () => screen.getByRole("textbox", { name: "level" });

    const typeLevel = (level) =>
        fireEvent.change(openLevel(), { target: { value: level } });

    const findMove = (name) => screen.getByText(name).closest("move");

    async function editWithMoves(moves) {
        const { compendium } = page.data.game;
        const { level, stats } = fixture.jackFrost;
        const copy = new PersonaCopy({ level, stats, moves });

        compendium.register(fixture.jackFrost, copy);
        renderPage(fixture.jackFrost);

        await press("Edit");
    }

    describe("with space for the move it reaches", () => {
        beforeEach(() => editWithMoves(["Bufu", "Pulinpa"]));

        test("learns the move, not yet saved", async () => {
            await typeLevel(10);

            const mabufu = within(findMove("Mabufu"));
            const known = within(screen.getByRole("status"));

            expect(mabufu.getByText("Learned")).toBeTruthy();
            expect(known.getByText("3 / 8")).toBeTruthy();
        });

        test("forgets the move again once it's lowered", async () => {
            await typeLevel(10);
            await typeLevel(8);

            const known = within(screen.getByRole("status"));

            expect(known.getByText("2 / 8")).toBeTruthy();
        });

        test("keeps a move checked by hand once it's lowered", async () => {
            await fireEvent.click(screen.getByLabelText("Mabufu"));
            await typeLevel(10);
            await typeLevel(8);

            const known = within(screen.getByRole("status"));

            expect(known.getByText("3 / 8")).toBeTruthy();
        });

        test("waits for the whole number to be typed", async () => {
            await fireEvent.input(openLevel(), { target: { value: "1" } });
            await fireEvent.input(openLevel(), { target: { value: "13" } });

            expect(screen.queryByText("Learned")).toBeNull();

            await fireEvent.change(openLevel());

            expect(screen.getAllByText("Learned")).toHaveLength(4);
        });

        test("can be saved", async () => {
            await typeLevel(10);
            await press("Save changes");

            const { moves } = page.data.game.compendium.get(fixture.jackFrost);

            expect(moves).toEqual(["Bufu", "Pulinpa", "Mabufu"]);
        });
    });

    describe("without space for the move it reaches", () => {
        const others = ["Dia", "Zio", "Agi", "Garu", "Kouha", "Eiha"];

        beforeEach(() => editWithMoves(["Bufu", "Pulinpa", ...others]));
        beforeEach(() => typeLevel(10));

        test("warns there are too many moves", () => {
            const known = within(screen.getByRole("status"));

            expect(known.getByText("Too many moves")).toBeTruthy();
            expect(known.getByText("9 / 8")).toBeTruthy();
        });

        test("can't be saved until a move is taken out", async () => {
            const save = screen.getByRole("button", { name: "Save changes" });
            const dia = screen.getByRole("checkbox", { name: "Dia" });

            expect(save.disabled).toBe(true);

            await fireEvent.click(dia);

            expect(save.disabled).toBe(false);
            expect(screen.queryByText("Too many moves")).toBeNull();
        });
    });

    test("keeps the version's name on the wide card", async () => {
        setWideLayout(true);
        await editWithMoves(["Bufu", "Pulinpa"]);

        expect(screen.getByText("Compendium")).toBeTruthy();
    });
});

describe("adding a Persona to the party from its page", () => {
    const levelInParty = () =>
        page.data.game.party.get(fixture.jackFrost).level;

    beforeEach(() => {
        const copy = PersonaCopy.fromDefault(fixture.jackFrost);

        copy.level = 12;
        page.data.game.compendium.register(fixture.jackFrost, copy);

        renderPage(fixture.jackFrost);
    });

    afterEach(() => localStorage.clear());

    test("starts from the compendium's version while it shows", async () => {
        await press("In the party");

        expect(levelInParty()).toBe(12);
    });

    test("starts from the default version while it shows", async () => {
        await press("Jack Frost");
        await press("In the party");

        expect(levelInParty()).toBe(8);
    });

    test("starts from the saved version while it's being edited", async () => {
        await press("Edit");
        await press("Raise level");
        await press("In the party");

        expect(levelInParty()).toBe(12);
    });

    test("starts over from another version once taken out", async () => {
        await press("In the party");
        await press("In the party");
        await press("Jack Frost");
        await press("In the party");

        expect(levelInParty()).toBe(8);
        expect(screen.getByRole("group", { name: "Party" })).toBeTruthy();
    });
});

describe("taking a Persona out of the party from its page", () => {
    const { jackFrost } = fixture;

    const isInParty = () => page.data.game.party.has(jackFrost);
    const findQuestion = () =>
        screen.queryByRole("dialog", { name: "Remove from party?" });

    function addAtLevel(level) {
        const { compendium, party } = page.data.game;
        const registered = PersonaCopy.fromDefault(jackFrost);
        const copy = PersonaCopy.fromDefault(jackFrost);

        registered.level = 12;
        copy.level = level;

        compendium.register(jackFrost, registered);
        party.add(jackFrost, copy);
    }

    afterEach(() => localStorage.clear());

    test("asks nothing when it matches the default version", async () => {
        addAtLevel(8);
        renderPage(jackFrost);

        await press("In the party");

        expect(findQuestion()).toBeNull();
        expect(isInParty()).toBe(false);
    });

    test("asks nothing when it matches the compendium's", async () => {
        addAtLevel(12);
        renderPage(jackFrost);

        await press("In the party");

        expect(findQuestion()).toBeNull();
        expect(isInParty()).toBe(false);
    });

    describe("when it matches neither", () => {
        beforeEach(() => addAtLevel(20));
        beforeEach(() => renderPage(jackFrost));
        beforeEach(() => press("In the party"));

        test("asks first", () => {
            expect(findQuestion().open).toBe(true);
            expect(isInParty()).toBe(true);
        });

        test("takes it out once confirmed", async () => {
            await press("Remove");

            expect(findQuestion()).toBeNull();
            expect(isInParty()).toBe(false);
        });

        test("keeps it once declined by a tap outside", async () => {
            await fireEvent.click(document.querySelector("dialog overlay"));

            expect(findQuestion()).toBeNull();
            expect(isInParty()).toBe(true);
        });
    });

    describe("with a draft that matches neither", () => {
        beforeEach(async () => {
            const { party } = page.data.game;

            addAtLevel(12);
            party.startDraft(jackFrost);
            party.draftOf(jackFrost).level = 20;

            renderPage(jackFrost);
            await press("In the party");
        });

        test("asks first", () => {
            expect(findQuestion().open).toBe(true);
            expect(isInParty()).toBe(true);
        });

        test("keeps the draft when Escape closes the question", async () => {
            await fireEvent.keyDown(findQuestion(), { key: "Escape" });

            expect(page.data.game.party.draftOf(jackFrost).level).toBe(20);
        });
    });
});

describe("a Persona's recipes", () => {
    describe("with Pixie and Omoikane registered", () => {
        beforeEach(() => register(fixture.pixie, fixture.omoikane));

        test("show an ingredient's Arcana and level", async () => {
            await renderRecipes(fixture.jackFrost);

            const name = fixture.pixie.name;
            const link = screen.getByRole("link", { name });
            const pixie = within(link.closest("ingredient"));
            const arcana = fixture.pixie.arcana;
            const level = `Lvl ${fixture.pixie.level}`;

            expect(pixie.getByText(arcana)).toBeTruthy();
            expect(pixie.getByText(level)).toBeTruthy();
        });

        test("list a pair with a Persona not registered", async () => {
            const recipes = await renderRecipes(fixture.jackFrost);
            const pairs = [...recipes.querySelectorAll("pair")].map(listNames);

            expect(pairs).toEqual([
                [fixture.pixie.name, fixture.omoikane.name],
                [fixture.silky.name, fixture.omoikane.name],
            ]);
        });

        test("link a Persona not registered to its page", async () => {
            await renderRecipes(fixture.jackFrost);

            const name = fixture.silky.name;
            const silky = screen.getByRole("link", { name });

            expect(silky.getAttribute("href")).toBe(`#/personas/${name}`);
        });

        test("mark a Persona not registered", async () => {
            await renderRecipes(fixture.jackFrost);

            const name = fixture.silky.name;
            const link = screen.getByRole("link", { name });
            const silky = within(link.closest("ingredient"));

            expect(silky.getAllByRole("img", emptySlot)).toHaveLength(1);
        });

        test("mark a registered Persona", async () => {
            await renderRecipes(fixture.jackFrost);

            const name = fixture.pixie.name;
            const link = screen.getByRole("link", { name });
            const pixie = within(link.closest("ingredient"));

            expect(pixie.getAllByRole("img", filledCard)).toHaveLength(1);
        });
    });

    test("say there's no recipe you can make yet with no pair for it", async () => {
        const recipes = within(await renderRecipes(fixture.pixie));

        expect(recipes.getByText("No recipe you can make yet")).toBeTruthy();
    });

    test("are not said to need each ingredient", async () => {
        const recipes = within(await renderRecipes(fixture.jackFrost));

        const intro = "To fuse, you need the following:";

        expect(recipes.queryByText(intro)).toBeNull();
    });
});

describe("a Persona's recipes using it", () => {
    describe("with partners registered", () => {
        beforeEach(() => register(fixture.pixie, fixture.silky));
        beforeEach(() => register(fixture.omoikane, fixture.blackFrost));

        test("list each partner with their result", async () => {
            const recipes = await renderRecipesUsing(fixture.omoikane);
            const rows = [...recipes.querySelectorAll("fusion")];

            expect(rows.map(listNames)).toEqual([
                [fixture.pixie.name, fixture.jackFrost.name],
                [fixture.silky.name, fixture.jackFrost.name],
            ]);
        });

        test("show a result's Arcana and level", async () => {
            const recipes = within(await renderRecipesUsing(fixture.pixie));

            const name = fixture.jackFrost.name;
            const link = recipes.getByRole("link", { name });
            const jackFrost = within(link.closest("result"));
            const arcana = fixture.jackFrost.arcana;
            const level = `Lvl ${fixture.jackFrost.level}`;

            expect(jackFrost.getByText(arcana)).toBeTruthy();
            expect(jackFrost.getByText(level)).toBeTruthy();
        });

        test("link a result not registered to its page", async () => {
            const recipes = within(await renderRecipesUsing(fixture.pixie));

            const name = fixture.jackFrost.name;
            const jackFrost = recipes.getByRole("link", { name });

            expect(jackFrost.getAttribute("href")).toBe(`#/personas/${name}`);
        });

        test("mark a result not registered", async () => {
            const recipes = within(await renderRecipesUsing(fixture.pixie));

            const name = fixture.jackFrost.name;
            const link = recipes.getByRole("link", { name });
            const jackFrost = within(link.closest("result"));

            expect(jackFrost.getAllByRole("img", emptySlot)).toHaveLength(1);
        });

        test("mark a registered result", async () => {
            const recipes = within(await renderRecipesUsing(fixture.jackFrost));

            const name = fixture.omoikane.name;
            const link = recipes.getByRole("link", { name });
            const omoikane = within(link.closest("result"));

            expect(omoikane.getAllByRole("img", filledCard)).toHaveLength(1);
        });

        test("are None where no row names the text", async () => {
            const recipes = await renderRecipesUsing(fixture.omoikane);

            await search(recipes, fixture.forneus.name);

            expect(within(recipes).getByText("None")).toBeTruthy();
        });
    });

    test("say there's no recipe yet with none registered", async () => {
        const recipes = within(await renderRecipesUsing(fixture.omoikane));

        expect(recipes.getByText("No recipe you can make yet")).toBeTruthy();
    });

    test("are listed for a special fusion", async () => {
        register(fixture.jackFrost, fixture.jackOLantern);

        const recipes = await renderRecipesUsing(fixture.blackFrost);
        const rows = [...recipes.querySelectorAll("fusion")];

        expect(rows.map(listNames)).toEqual([
            [fixture.jackFrost.name, fixture.omoikane.name],
            [fixture.jackOLantern.name, fixture.omoikane.name],
        ]);
    });
});

describe("a Persona's fusion recipes", () => {
    test("show the recipes for the Persona first", async () => {
        await renderFusion(fixture.jackFrost);

        const tab = screen.getByRole("tab", fuseMe);
        const recipes = screen.getByRole("tabpanel", fuseMe);
        const using = screen.queryByRole("tabpanel", asAComponent);

        expect(tab.getAttribute("aria-selected")).toBe("true");
        expect(recipes).toBeTruthy();
        expect(using).toBeNull();
    });

    test("show the recipes using it once their tab is chosen", async () => {
        await renderFusion(fixture.jackFrost);

        await chooseTab(asAComponent);

        const tab = screen.getByRole("tab", asAComponent);
        const recipes = screen.queryByRole("tabpanel", fuseMe);
        const using = screen.getByRole("tabpanel", asAComponent);

        expect(tab.getAttribute("aria-selected")).toBe("true");
        expect(using).toBeTruthy();
        expect(recipes).toBeNull();
    });

    test("show a special fusion's recipe first", async () => {
        await renderFusion(fixture.blackFrost);

        const section = within(screen.getByRole("tabpanel", fusion));
        const tab = section.getByRole("tab", fuseMe);
        const recipe = section.getByRole("tabpanel", fuseMe);
        const using = section.queryByRole("tabpanel", asAComponent);

        expect(section.getAllByRole("tab")).toHaveLength(2);
        expect(tab.getAttribute("aria-selected")).toBe("true");
        expect(recipe).toBeTruthy();
        expect(using).toBeNull();
    });

    test("are left off for a DLC Persona", () => {
        const detail = renderDetail(fixture.arsene);

        expect(detail.querySelector("fusions")).toBeNull();
    });

    describe("filtered by name", () => {
        test("narrow a list to the rows naming the text", async () => {
            await renderFusion(fixture.jackFrost);

            const recipes = screen.getByRole("tabpanel", fuseMe);

            await search(recipes, fixture.silky.name);

            expect(listRecipes(recipes)).toEqual([
                [fixture.silky.name, fixture.omoikane.name],
            ]);
        });

        test("leave the other list whole", async () => {
            register(fixture.kingFrost, fixture.blackFrost);

            await renderFusion(fixture.jackFrost);

            const recipes = screen.getByRole("tabpanel", fuseMe);

            await search(recipes, fixture.silky.name);
            await chooseTab(asAComponent);

            const using = screen.getByRole("tabpanel", asAComponent);

            expect(listRecipes(using)).toEqual([
                [fixture.kingFrost.name, fixture.silky.name],
                [fixture.blackFrost.name, fixture.omoikane.name],
            ]);
        });

        test("show every row again once the text is cleared", async () => {
            await renderFusion(fixture.jackFrost);

            const recipes = screen.getByRole("tabpanel", fuseMe);

            await search(recipes, fixture.silky.name);
            await search(recipes, "");

            expect(listRecipes(recipes)).toEqual([
                [fixture.pixie.name, fixture.omoikane.name],
                [fixture.silky.name, fixture.omoikane.name],
            ]);
        });

        test("are None where no row names the text", async () => {
            await renderFusion(fixture.jackFrost);

            const recipes = screen.getByRole("tabpanel", fuseMe);

            await search(recipes, fixture.forneus.name);

            expect(within(recipes).getByText("None")).toBeTruthy();
        });

        test("start empty on the next Persona's page", async () => {
            const { rerender } = renderPage(fixture.jackFrost);

            await chooseTab(fusion);

            const recipes = screen.getByRole("tabpanel", fuseMe);

            await search(recipes, fixture.silky.name);
            await rerender({ persona: fixture.omoikane });

            const next = screen.getByRole("tabpanel", fuseMe);

            expect(within(next).getByRole("searchbox").value).toBe("");
        });
    });
});

describe("a Persona's fusions at the player's level", () => {
    const { raw, pixie, nekomata, omoikane, jackFrost } = fixture;

    const startGame = (...personas) => {
        page.data.game = new Game({ personas, arcanaChart });
    };

    const setLevel = (level) => (page.data.game.player.level = level);

    describe("in Fuse me", () => {
        test("follow the level while the tab is open", async () => {
            startGame(pixie, nekomata, omoikane);
            setLevel(7);

            const recipes = await renderRecipes(nekomata);

            expect(listRecipes(recipes)).toEqual([[pixie.name, omoikane.name]]);

            setLevel(5);
            await tick();

            expect(listRecipes(recipes)).toEqual([]);
        });

        test("hide a special recipe with one above the level", async () => {
            const recipe = [pixie.name, omoikane.name];
            const special = Persona.fromYAML({ ...raw.nekomata, recipe });

            startGame(pixie, omoikane, special);
            setLevel(5);

            const recipes = await renderRecipes(special);

            expect(listNames(recipes)).toEqual([]);
        });
    });

    describe("in As a component", () => {
        test("hide a partner above the level", async () => {
            startGame(pixie, nekomata, omoikane);
            register(omoikane);
            setLevel(5);

            const recipes = await renderRecipesUsing(pixie);

            expect(listRecipes(recipes)).toEqual([]);
        });

        test("hide a result above the level, its partner within", async () => {
            startGame(pixie, nekomata, omoikane, jackFrost);
            register(omoikane);
            setLevel(7);

            const recipes = await renderRecipesUsing(pixie);

            expect(listRecipes(recipes)).toEqual([]);
        });

        test("hide a DLC result above the level", async () => {
            const dlc = dlcWithId("p5r-1");
            const entry = { ...raw.jackFrost, prerequisite: { dlc: dlc.id } };
            const dlcJackFrost = Persona.fromYAML(entry);

            startGame(pixie, omoikane, dlcJackFrost);
            register(omoikane);
            page.data.game.dlc.add(dlc);
            setLevel(7);

            const recipes = await renderRecipesUsing(pixie);

            expect(listRecipes(recipes)).toEqual([]);
        });

        test("hide a result above the level with all Personas shown", async () => {
            startGame(pixie, omoikane, jackFrost);
            register(omoikane);
            page.data.game.settings.spoilers.shouldShowAllPersonas = true;
            setLevel(7);

            const recipes = await renderRecipesUsing(pixie);

            expect(listRecipes(recipes)).toEqual([]);
        });
    });
});

describe("a special fusion's recipe", () => {
    beforeEach(() => register(fixture.jackFrost));

    test("lists its ingredients", async () => {
        const recipes = await renderRecipes(fixture.blackFrost);

        expect(listNames(recipes)).toEqual([
            fixture.jackFrost.name,
            fixture.jackOLantern.name,
            fixture.kingFrost.name,
        ]);
    });

    test("has no filter", async () => {
        const recipe = within(await renderRecipes(fixture.blackFrost));

        expect(recipe.queryByRole("searchbox")).toBeNull();
    });

    test("says each ingredient is needed", async () => {
        const recipe = within(await renderRecipes(fixture.blackFrost));

        const intro = "To fuse, you need the following:";

        expect(recipe.getByText(intro)).toBeTruthy();
    });

    test("links an ingredient not registered to its page", async () => {
        await renderRecipes(fixture.blackFrost);

        const name = fixture.kingFrost.name;
        const kingFrost = screen.getByRole("link", { name });

        expect(kingFrost.getAttribute("href")).toBe(`#/personas/${name}`);
    });

    test("marks an ingredient not registered", async () => {
        await renderRecipes(fixture.blackFrost);

        const name = fixture.kingFrost.name;
        const link = screen.getByRole("link", { name });
        const kingFrost = within(link.closest("ingredient"));

        expect(kingFrost.getAllByRole("img", emptySlot)).toHaveLength(1);
    });

    test("marks a registered ingredient", async () => {
        await renderRecipes(fixture.blackFrost);

        const name = fixture.jackFrost.name;
        const link = screen.getByRole("link", { name });
        const jackFrost = within(link.closest("ingredient"));

        expect(jackFrost.getAllByRole("img", filledCard)).toHaveLength(1);
    });
});
