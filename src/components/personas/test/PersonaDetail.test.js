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
import * as fixture from "@js/persona/test/fixtures.js";
import { loadSkillsFromYAML } from "@js/skill/skill.svelte.js";
import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";
import { loadPersonasFromYAML } from "@js/persona/persona.svelte.js";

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

const everyPersona = await loadPersonasFromYAML();

let arcanaChart;

beforeAll(() => (page.data.personas = fixture.personas));
beforeAll(async () => (page.data.skills = await loadSkillsFromYAML()));
beforeAll(async () => (arcanaChart = await loadArcanaChartFromYAML()));
beforeEach(() => (page.data.game = new Game({ personas, arcanaChart })));
beforeEach(() => (page.data.game.player.level = MAX_LEVEL));
beforeEach(() => setWideLayout(false));

afterEach(cleanup);
afterEach(() => vi.unstubAllGlobals());

function startGame(...personas) {
    page.data.game = new Game({ personas, arcanaChart });
    setLevel(MAX_LEVEL);
}

function setLevel(level) {
    page.data.game.player.level = level;
}

function showAllPersonas() {
    const { settings } = page.data.game;

    settings.spoilers.shouldShowAllPersonas = true;
}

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

function getLevelInput() {
    return screen.getByRole("textbox", { name: "Jack Frost's level" });
}

function search(panel, text) {
    const filter = within(panel).getByRole("searchbox");

    return fireEvent.input(filter, { target: { value: text } });
}

function listRecipes(panel) {
    const rows = panel.querySelectorAll("pair");

    return [...rows].map(listNames);
}

function listOperators(panel) {
    const operators = panel.querySelectorAll("operator");

    return [...operators].map((operator) => operator.dataset.type);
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

    test("show Fusion for a DLC Persona too", async () => {
        await renderFusion(fixture.arsene);

        expect(screen.getByRole("tabpanel", fusion)).toBeTruthy();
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

    test("mark a move it learns later as unlearned", () => {
        const mabufu = renderMoves(fixture.jackFrost)[2];

        expect(mabufu.matches(".unlearned")).toBe(true);
    });

    test("leave an innate move unmarked", () => {
        const bufu = renderMoves(fixture.jackFrost)[0];

        expect(bufu.matches(".unlearned")).toBe(false);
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

    test("has no card to press once the Persona is registered", () => {
        register(fixture.jackFrost);

        renderPage(fixture.jackFrost);

        expect(screen.queryByRole("button", { name: "Jack Frost" })).toBeNull();
    });
});

describe("editing a Persona's level from its page", () => {
    const escape = { key: "Escape" };

    const queryButton = (name) => screen.queryByRole("button", { name });
    const readLevel = (detail) =>
        detail.querySelector("level value").textContent;

    test("needs the Persona registered", () => {
        renderPage(fixture.jackFrost);

        expect(queryButton("Edit")).toBeNull();
    });

    test("swaps the gear for Save and Cancel", async () => {
        register(fixture.jackFrost);
        renderPage(fixture.jackFrost);

        await press("Edit");

        expect(queryButton("Save")).toBeTruthy();
        expect(queryButton("Cancel")).toBeTruthy();
        expect(queryButton("Edit")).toBeNull();
    });

    test("shows the new level once saved", async () => {
        register(fixture.jackFrost);

        const detail = renderDetail(fixture.jackFrost);

        await press("Edit");
        await press("Raise Jack Frost's level");
        await press("Save");

        expect(readLevel(detail)).toBe("9");
        expect(queryButton("Edit")).toBeTruthy();
    });

    test("starts from the level saved last", async () => {
        register(fixture.jackFrost);
        renderPage(fixture.jackFrost);

        await press("Edit");
        await press("Raise Jack Frost's level");
        await press("Save");
        await press("Edit");

        expect(getLevelInput().value).toBe("9");
    });

    test("can't lower the level under the Persona's own", async () => {
        register(fixture.jackFrost);
        renderPage(fixture.jackFrost);

        await press("Edit");

        expect(queryButton("Lower Jack Frost's level").disabled).toBe(true);
    });

    test("shows the level from before once cancelled", async () => {
        register(fixture.jackFrost);

        const detail = renderDetail(fixture.jackFrost);

        await press("Edit");
        await press("Raise Jack Frost's level");
        await press("Cancel");

        expect(readLevel(detail)).toBe("8");
        expect(queryButton("Edit")).toBeTruthy();
    });

    test("is cancelled by Escape with nothing focused", async () => {
        register(fixture.jackFrost);

        const detail = renderDetail(fixture.jackFrost);

        await press("Edit");
        await press("Raise Jack Frost's level");
        await fireEvent.keyDown(document.body, escape);

        expect(readLevel(detail)).toBe("8");
        expect(queryButton("Edit")).toBeTruthy();
    });

    test("is cancelled by Escape in the level", async () => {
        register(fixture.jackFrost);
        renderPage(fixture.jackFrost);

        await press("Edit");
        await fireEvent.keyDown(getLevelInput(), escape);

        expect(queryButton("Edit")).toBeTruthy();
    });

    test("goes on after Escape in a fusion list's filter", async () => {
        register(fixture.jackFrost);

        const recipes = await renderRecipes(fixture.jackFrost);
        const filter = within(recipes).getByRole("searchbox");

        await press("Edit");
        await fireEvent.keyDown(filter, escape);

        expect(queryButton("Save")).toBeTruthy();
    });
});

describe("editing a Persona's stats from its page", () => {
    const getButton = (name) => screen.getByRole("button", { name });
    const getStat = (name) => screen.getByRole("group", { name });
    const getStrengthInput = () =>
        screen.getByRole("textbox", { name: "Jack Frost's strength" });

    const enterStrength = (value) =>
        fireEvent.change(getStrengthInput(), { target: { value } });

    beforeEach(() => register(fixture.jackFrost));
    beforeEach(() => renderPage(fixture.jackFrost));
    beforeEach(() => press("Edit"));

    test("shows a stat raised by one once saved", async () => {
        await press("Raise Jack Frost's strength");
        await press("Save");

        expect(screen.getByRole("img", { name: "strength: 6" })).toBeTruthy();
    });

    test("can't lower a stat under the Persona's own", () => {
        expect(getButton("Lower Jack Frost's strength").disabled).toBe(true);
    });

    test("can't raise a stat over 99", async () => {
        await enterStrength("99");

        expect(getButton("Raise Jack Frost's strength").disabled).toBe(true);
    });

    test("shows the stat from before once cancelled", async () => {
        await enterStrength("30");
        await press("Cancel");

        expect(screen.getByRole("img", { name: "strength: 5" })).toBeTruthy();
    });

    test("is cancelled by Escape in a stat", async () => {
        await fireEvent.keyDown(getStrengthInput(), { key: "Escape" });

        expect(getButton("Edit")).toBeTruthy();
    });

    test("starts from the stat saved last", async () => {
        await enterStrength("30");
        await press("Save");
        await press("Edit");

        expect(getStrengthInput().value).toBe("30");
    });

    test("marks the highest as it changes", async () => {
        await enterStrength("30");

        const strength = getStat("strength: 30");
        const magic = getStat("magic: 9");

        expect(strength.classList.contains("highest")).toBe(true);
        expect(magic.classList.contains("highest")).toBe(false);
    });

    test("fits every bar to the highest as it changes", async () => {
        await enterStrength("30");

        const strength = getStat("strength: 30");
        const magic = getStat("magic: 9");

        expect(strength.querySelectorAll("segment.lit")).toHaveLength(10);
        expect(magic.querySelectorAll("segment.lit")).toHaveLength(3);
    });
});

describe("un-registering a Persona from its page", () => {
    const unregister = { name: "Un-register" };
    const edit = { name: "Edit" };

    const queryButton = (button) => screen.queryByRole("button", button);
    const answer = (name) =>
        fireEvent.click(
            within(screen.getByRole("dialog")).getByRole("button", { name }),
        );

    beforeEach(() => register(fixture.jackFrost));

    test("is offered only while editing", async () => {
        renderPage(fixture.jackFrost);

        expect(queryButton(unregister)).toBeNull();

        await press("Edit");

        expect(queryButton(unregister)).toBeTruthy();
    });

    test("isn't offered for a Persona in the party", async () => {
        const { party } = page.data.game;

        party.add(fixture.jackFrost);
        renderPage(fixture.jackFrost);

        await press("Edit");

        expect(queryButton(unregister)).toBeNull();
    });

    test("isn't offered for the starting Persona", async () => {
        const orpheus = everyPersona.get("Orpheus");

        renderPage(orpheus);

        await press("Edit");

        expect(queryButton(unregister)).toBeNull();
    });

    test("is offered in the wide layout too", async () => {
        setWideLayout(true);
        renderPage(fixture.jackFrost);

        await press("Edit");

        expect(queryButton(unregister)).toBeTruthy();
    });

    test("isn't offered for a Persona from an owned DLC", async () => {
        const { arsene } = fixture;
        const { dlc } = page.data.game;
        const { prerequisites } = arsene;

        dlc.add(dlcWithId(prerequisites.dlc));
        renderPage(arsene);

        await press("Edit");

        expect(queryButton(unregister)).toBeNull();
    });

    test("asks first, naming the Persona", async () => {
        const { compendium } = page.data.game;

        renderPage(fixture.jackFrost);

        await press("Edit");
        await press("Un-register");

        const name = "Un-register Jack Frost?";

        expect(screen.getByRole("dialog", { name }).open).toBe(true);
        expect(compendium.has(fixture.jackFrost)).toBe(true);
    });

    test("asks about the edits being made", async () => {
        renderPage(fixture.jackFrost);

        await press("Edit");
        await press("Raise Jack Frost's level");
        await press("Un-register");

        const name = "Un-register Jack Frost and drop its edits?";

        expect(screen.getByRole("dialog", { name })).toBeTruthy();
    });

    test("asks about the edits being made to a stat", async () => {
        renderPage(fixture.jackFrost);

        await press("Edit");
        await press("Raise Jack Frost's strength");
        await press("Un-register");

        const name = "Un-register Jack Frost and drop its edits?";

        expect(screen.getByRole("dialog", { name })).toBeTruthy();
    });

    test("asks about the edits saved before", async () => {
        renderPage(fixture.jackFrost);

        await press("Edit");
        await press("Raise Jack Frost's level");
        await press("Save");
        await press("Edit");
        await press("Un-register");

        const name = "Un-register Jack Frost and drop its edits?";

        expect(screen.getByRole("dialog", { name })).toBeTruthy();
    });

    test("empties its card and ends the edit once confirmed", async () => {
        renderPage(fixture.jackFrost);

        await press("Edit");
        await press("Un-register");
        await answer("Un-register");

        expect(screen.getByRole("group", emptySlot)).toBeTruthy();
        expect(screen.queryByRole("textbox")).toBeNull();
        expect(queryButton(edit)).toBeNull();
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    test("forgets the edits saved before", async () => {
        const detail = renderDetail(fixture.jackFrost);

        await press("Edit");
        await press("Raise Jack Frost's level");
        await press("Save");
        await press("Edit");
        await press("Un-register");
        await answer("Un-register");

        register(fixture.jackFrost);
        await tick();

        expect(detail.querySelector("level value").textContent).toBe("8");
        expect(queryButton(edit)).toBeTruthy();
    });

    test("keeps the edit going once cancelled", async () => {
        const { compendium } = page.data.game;

        renderPage(fixture.jackFrost);

        await press("Edit");
        await press("Raise Jack Frost's level");
        await press("Un-register");
        await answer("Cancel");

        expect(screen.queryByRole("dialog")).toBeNull();
        expect(getLevelInput().value).toBe("9");
        expect(compendium.has(fixture.jackFrost)).toBe(true);
    });
});

describe("the version on a Persona's card, in the wide layout", () => {
    beforeEach(() => setWideLayout(true));

    test("is Default until the Persona is registered", () => {
        renderPage(fixture.jackFrost);

        expect(screen.getByText("Default")).toBeTruthy();
    });

    test("is Compendium once the Persona is registered", () => {
        register(fixture.jackFrost);
        renderPage(fixture.jackFrost);

        expect(screen.getByText("Compendium")).toBeTruthy();
    });
});

describe("a Persona's recipes", () => {
    describe("with Pixie and Omoikane registered", () => {
        beforeEach(() => register(fixture.pixie, fixture.omoikane));

        test("show an ingredient's Arcana and level", async () => {
            await renderRecipes(fixture.jackFrost);

            const name = fixture.pixie.name;
            const link = screen.getByRole("link", { name });
            const pixie = within(link.closest("persona"));
            const arcana = fixture.pixie.arcana;
            const level = `Lvl ${fixture.pixie.level}`;

            expect(pixie.getByText(arcana)).toBeTruthy();
            expect(pixie.getByText(level)).toBeTruthy();
        });

        test("list a pair with a Persona not registered", async () => {
            const recipes = await renderRecipes(fixture.jackFrost);

            expect(listRecipes(recipes)).toEqual([
                [fixture.pixie.name, fixture.omoikane.name],
                [fixture.silky.name, fixture.omoikane.name],
            ]);
        });

        test("put a plus between the two ingredients", async () => {
            const recipes = await renderRecipes(fixture.jackFrost);

            expect(listOperators(recipes)).toEqual(["plus", "plus"]);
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
            const silky = within(link.closest("persona"));

            expect(silky.getAllByRole("img", emptySlot)).toHaveLength(1);
        });

        test("mark a registered Persona", async () => {
            await renderRecipes(fixture.jackFrost);

            const name = fixture.pixie.name;
            const link = screen.getByRole("link", { name });
            const pixie = within(link.closest("persona"));

            expect(pixie.getAllByRole("img", filledCard)).toHaveLength(1);
        });
    });

    test("are not said to need each ingredient", async () => {
        const recipes = within(await renderRecipes(fixture.jackFrost));

        const intro = "To fuse, you need the following:";

        expect(recipes.queryByText(intro)).toBeNull();
    });
});

describe("a Persona's recipes using it", () => {
    describe("with Omoikane registered", () => {
        beforeEach(() => register(fixture.omoikane));

        test("list each partner with their result", async () => {
            const recipes = await renderRecipesUsing(fixture.omoikane);

            expect(listRecipes(recipes)).toEqual([
                [fixture.pixie.name, fixture.jackFrost.name],
                [fixture.silky.name, fixture.jackFrost.name],
            ]);
        });

        test("put an equals sign before the result", async () => {
            const recipes = await renderRecipesUsing(fixture.omoikane);

            expect(listOperators(recipes)).toEqual(["equals", "equals"]);
        });

        test("show a result's Arcana and level", async () => {
            const recipes = within(await renderRecipesUsing(fixture.pixie));

            const name = fixture.jackFrost.name;
            const link = recipes.getByRole("link", { name });
            const jackFrost = within(link.closest("persona"));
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
            const jackFrost = within(link.closest("persona"));

            expect(jackFrost.getAllByRole("img", emptySlot)).toHaveLength(1);
        });

        test("mark a partner not registered", async () => {
            const recipes = within(await renderRecipesUsing(fixture.omoikane));

            const name = fixture.pixie.name;
            const link = recipes.getByRole("link", { name });
            const pixie = within(link.closest("persona"));

            expect(pixie.getAllByRole("img", emptySlot)).toHaveLength(1);
        });

        test("mark a registered partner", async () => {
            const recipes = within(await renderRecipesUsing(fixture.pixie));

            const name = fixture.omoikane.name;
            const link = recipes.getByRole("link", { name });
            const omoikane = within(link.closest("persona"));

            expect(omoikane.getAllByRole("img", filledCard)).toHaveLength(1);
        });

        test("mark a registered result", async () => {
            const recipes = within(await renderRecipesUsing(fixture.jackFrost));

            const name = fixture.omoikane.name;
            const link = recipes.getByRole("link", { name });
            const omoikane = within(link.closest("persona"));

            expect(omoikane.getAllByRole("img", filledCard)).toHaveLength(1);
        });

        test("are None where no row names the text", async () => {
            const recipes = await renderRecipesUsing(fixture.omoikane);

            await search(recipes, fixture.forneus.name);

            expect(within(recipes).getByText("None")).toBeTruthy();
        });

        test("are None for the Persona's own name", async () => {
            const recipes = await renderRecipesUsing(fixture.omoikane);

            await search(recipes, fixture.omoikane.name);

            expect(within(recipes).getByText("None")).toBeTruthy();
        });
    });

    test("are listed for a special fusion", async () => {
        const recipes = await renderRecipesUsing(fixture.blackFrost);

        expect(listRecipes(recipes)).toEqual([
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

    test("keep the chosen tab on the next Persona's page", async () => {
        const { rerender } = renderPage(fixture.jackFrost);

        await chooseTab(fusion);
        await chooseTab(asAComponent);
        await rerender({ persona: fixture.kingFrost });

        const tab = screen.getByRole("tab", asAComponent);
        const using = screen.getByRole("tabpanel", asAComponent);

        expect(tab.getAttribute("aria-selected")).toBe("true");
        expect(using).toBeTruthy();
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
    const { raw, pixie, silky, nekomata, omoikane } = fixture;
    const { jackFrost, kingFrost, blackFrost } = fixture;

    const dlc = dlcWithId("p5r-1");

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

        test("say to keep leveling in the recipes' place", async () => {
            startGame(pixie, nekomata, omoikane);
            setLevel(5);

            const recipes = within(await renderRecipes(nekomata));

            expect(recipes.getByText("Keep leveling!")).toBeTruthy();
            expect(recipes.queryByRole("searchbox")).toBeNull();
        });

        test("list every level's with all Personas shown", async () => {
            startGame(pixie, nekomata, omoikane);
            showAllPersonas();
            setLevel(5);

            const recipes = await renderRecipes(nekomata);

            expect(listRecipes(recipes)).toEqual([[pixie.name, omoikane.name]]);
        });

        test("list an owned DLC's ingredient above the level", async () => {
            const entry = { ...raw.omoikane, prerequisite: { dlc: dlc.id } };
            const dlcOmoikane = Persona.fromYAML(entry);

            startGame(pixie, nekomata, dlcOmoikane);
            page.data.game.dlc.add(dlc);
            setLevel(5);

            const recipes = await renderRecipes(nekomata);

            expect(listRecipes(recipes)).toEqual([[pixie.name, omoikane.name]]);
        });

        test("list the recipes for a Persona above the level", async () => {
            startGame(pixie, omoikane, jackFrost);
            setLevel(7);

            const recipes = await renderRecipes(jackFrost);

            expect(listRecipes(recipes)).toEqual([[pixie.name, omoikane.name]]);
        });
    });

    describe("in As a component", () => {
        test("list a partner within the level, not registered", async () => {
            startGame(pixie, nekomata, omoikane);
            setLevel(7);

            const recipes = await renderRecipesUsing(pixie);

            expect(listRecipes(recipes)).toEqual([
                [omoikane.name, nekomata.name],
            ]);
        });

        test("hide a partner above the level", async () => {
            startGame(pixie, silky, nekomata, omoikane);
            register(omoikane);
            setLevel(4);

            const recipes = await renderRecipesUsing(omoikane);

            expect(listRecipes(recipes)).toEqual([[pixie.name, nekomata.name]]);
        });

        test("list a registered partner above the level", async () => {
            startGame(pixie, nekomata, omoikane);
            register(omoikane);
            setLevel(5);

            const recipes = await renderRecipesUsing(pixie);

            expect(listRecipes(recipes)).toEqual([
                [omoikane.name, nekomata.name],
            ]);
        });

        test("hide a result above the level", async () => {
            startGame(silky, omoikane, jackFrost, kingFrost, blackFrost);
            register(jackFrost, kingFrost, blackFrost);
            setLevel(5);

            const recipes = await renderRecipesUsing(jackFrost);

            expect(listRecipes(recipes)).toEqual([
                [kingFrost.name, silky.name],
            ]);
        });

        test("list every level's with all Personas shown", async () => {
            startGame(pixie, omoikane, jackFrost);
            showAllPersonas();
            setLevel(5);

            const recipes = await renderRecipesUsing(pixie);

            expect(listRecipes(recipes)).toEqual([
                [omoikane.name, jackFrost.name],
            ]);
        });

        test("hide an owned DLC's result above the level", async () => {
            const entry = { ...raw.jackFrost, prerequisite: { dlc: dlc.id } };
            const dlcJackFrost = Persona.fromYAML(entry);

            startGame(pixie, omoikane, dlcJackFrost);
            page.data.game.dlc.add(dlc);
            setLevel(7);

            const recipes = await renderRecipesUsing(pixie);

            expect(listRecipes(recipes)).toEqual([]);
        });

        test("say to keep leveling in the recipes' place", async () => {
            startGame(pixie, omoikane, jackFrost);
            setLevel(7);

            const recipes = within(await renderRecipesUsing(pixie));

            expect(recipes.getByText("Keep leveling!")).toBeTruthy();
            expect(recipes.queryByRole("searchbox")).toBeNull();
        });

        test("hide every one for a Persona above the level", async () => {
            register(kingFrost);
            setLevel(7);

            const recipes = await renderRecipesUsing(jackFrost);

            expect(listRecipes(recipes)).toEqual([]);
        });

        test("follow the level while the tab is open", async () => {
            register(kingFrost);
            setLevel(7);

            const recipes = await renderRecipesUsing(jackFrost);

            setLevel(8);
            await tick();

            expect(listRecipes(recipes)).toEqual([
                [kingFrost.name, silky.name],
            ]);
        });
    });
});

describe("a special fusion's recipe", () => {
    const ingredients = [
        fixture.jackFrost.name,
        fixture.jackOLantern.name,
        fixture.kingFrost.name,
    ];

    beforeEach(() => register(fixture.jackFrost));

    test("lists its ingredients", async () => {
        const recipes = await renderRecipes(fixture.blackFrost);

        expect(listNames(recipes)).toEqual(ingredients);
    });

    test("lists ingredients above the player's level", async () => {
        setLevel(1);

        const recipes = await renderRecipes(fixture.blackFrost);

        expect(listNames(recipes)).toEqual(ingredients);
    });

    test("lists ingredients that aren't unlocked", async () => {
        startGame(fixture.blackFrost);

        const recipes = await renderRecipes(fixture.blackFrost);

        expect(listNames(recipes)).toEqual(ingredients);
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
        const kingFrost = within(link.closest("persona"));

        expect(kingFrost.getAllByRole("img", emptySlot)).toHaveLength(1);
    });

    test("marks a registered ingredient", async () => {
        await renderRecipes(fixture.blackFrost);

        const name = fixture.jackFrost.name;
        const link = screen.getByRole("link", { name });
        const jackFrost = within(link.closest("persona"));

        expect(jackFrost.getAllByRole("img", filledCard)).toHaveLength(1);
    });
});
