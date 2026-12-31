import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
    cleanup,
    fireEvent,
    render,
    screen,
    within,
} from "@testing-library/svelte";

import { MAX_RANK } from "@constants";

import { Game } from "@js/core/game.svelte.js";
import { personas, pixie } from "@js/persona/test/fixtures.js";
import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";
import * as model from "@js/schedule/activity.js";
import { Timeline } from "@js/schedule/timeline.js";
import * as fixture from "@js/schedule/test/fixtures.js";
import { filterContext } from "./filter-context.js";
import {
    CompletedFilter,
    COMPLETED_DELAY,
} from "../completed-filter.svelte.js";

import Activity from "@components/schedule/activities/Activity.svelte";

const { kazushi, goIntoBookworms } = fixture;
const chariotRank1 = new model.Social({ ...kazushi, rank: 1 });
const hierophantRank1 = new model.Social({ ...goIntoBookworms, rank: 1 });
const hierophantRank2 = new model.Social({ ...goIntoBookworms, rank: 2 });
const bondRankUps = [chariotRank1, hierophantRank1];

const schedule = fixture.april21.activities;
const arcanaChart = await loadArcanaChartFromYAML();

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

let context;

beforeEach(() => (page.data.personas = personas));
beforeEach(() => (page.data.game = new Game({ schedule, bondRankUps })));
beforeEach(() => (context = filterContext(page.data.game)));

afterEach(cleanup);

const { device } = window.happyDOM.settings;

const setLessMotion = (lessMotion) =>
    (device.prefersReducedMotion = lessMotion ? "reduce" : "no-preference");

const getPixieCheckbox = () =>
    screen.getByRole("checkbox", { name: "Pixie Lvl 2" });

const getNekomataCheckbox = () =>
    screen.getByRole("checkbox", { name: "Nekomata Lvl 3" });

const getActivity = (name) =>
    screen.getByRole("checkbox", { name }).closest("activity");

const listNames = () =>
    screen.queryAllByRole("link").map((link) => link.textContent);

const getIngredients = (name) => screen.getByRole("dialog", { name });

const buildGame = (names) =>
    new Game({
        personas: names.map((name) => personas.get(name)),
        arcanaChart,
        schedule,
    });

describe("an activity", () => {
    test("has a checkbox named by its tags and words", () => {
        render(Activity, { props: { activity: fixture.buyTakoyaki } });

        const name = "strip mall octopia Buy Weird Takoyaki";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("is tagged for the stylesheet to colour by type", () => {
        render(Activity, { props: { activity: fixture.findKey } });

        expect(screen.getByText("request").dataset.type).toBe("request");
    });

    test("marks its location apart from the place within it", () => {
        render(Activity, { props: { activity: fixture.buyTakoyaki } });

        expect(screen.getByText("strip mall").matches(".location")).toBe(true);
        expect(screen.getByText("octopia").matches(".location")).toBe(false);
    });

    test("carries its flags for the stylesheet to style it", () => {
        render(Activity, { props: { activity: fixture.sellMaterials } });

        const name = "money Sell all materials (under ¥40,000 total? reload)";
        const activity = screen
            .getByRole("checkbox", { name })
            .closest("activity");

        expect(activity.matches(".money")).toBe(true);
    });

    test("shows its flags after its other tags", () => {
        render(Activity, { props: { activity: fixture.studyTogether } });

        const name = "academics dorm optional hangout Study together";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("for a stat shows the rank it raises the stat to", () => {
        render(Activity, { props: { activity: fixture.wildDuckBurger } });

        expect(screen.getAllByText("→ courage 2")).toHaveLength(1);
    });

    test("for a stat that raises its rank has no social tag", () => {
        render(Activity, { props: { activity: fixture.wildDuckBurger } });

        expect(screen.queryByText("social")).toBeNull();
    });

    test("for a stat at its top rank shows the stat maxed", () => {
        const rank = MAX_RANK.STAT;
        const activity = new model.Stat({ ...fixture.wildDuckBurger, rank });
        render(Activity, { props: { activity } });

        expect(screen.getAllByText("→ courage maxed")).toHaveLength(1);
    });

    test("for a Social Link shows the rank it raises its Arcana to", () => {
        render(Activity, { props: { activity: fixture.kazushi } });

        expect(screen.getAllByText("→ chariot 3")).toHaveLength(1);
    });

    test("for a Social Link carries its Arcana for the stylesheet", () => {
        page.data.game.activities.complete(chariotRank1);
        render(Activity, { props: { activity: fixture.kazushi } });

        const name = "chariot Kazushi → chariot 3";
        const activity = screen
            .getByRole("checkbox", { name })
            .closest("activity");

        expect(activity.dataset.arcana).toBe("chariot");
    });

    test("for anything but a Social Link carries no Arcana", () => {
        render(Activity, { props: { activity: fixture.buyTakoyaki } });

        const name = "strip mall octopia Buy Weird Takoyaki";
        const activity = screen
            .getByRole("checkbox", { name })
            .closest("activity");

        expect(activity.hasAttribute("data-arcana")).toBe(false);
    });

    test("for a Social Link at a stat's top rank shows the rank", () => {
        const rank = MAX_RANK.STAT;
        const activity = new model.Social({ ...fixture.kazushi, rank });
        render(Activity, { props: { activity } });

        expect(screen.getAllByText(`→ chariot ${rank}`)).toHaveLength(1);
    });

    test("whose answers branch shows the rank it raises its Arcana to", () => {
        const activity = fixture.practiceWithTeammate;
        render(Activity, { props: { activity } });

        expect(screen.getAllByText("→ strength 2")).toHaveLength(1);
    });

    test("shows the trophy it earns after its words", () => {
        render(Activity, { props: { activity: fixture.clearMenu } });

        const name = "courage strip mall Clear the menu Clean Plate";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("for a job reads Part-time job with its tags", () => {
        render(Activity, { props: { activity: fixture.washDishes } });

        const name = "cafe charm courage strip mall Part-time job";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });
});

describe("a Social Link's Arcana tag", () => {
    test("is left out before its bond is at rank 1", () => {
        render(Activity, { props: { activity: goIntoBookworms } });

        const name = "strip mall Go into Bookworms";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("is a social tag on its bond's rank 1 activity", () => {
        render(Activity, { props: { activity: hierophantRank1 } });

        const name = "social strip mall Go into Bookworms → hierophant 1";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("is a social tag on a later rank up before rank 1", () => {
        render(Activity, { props: { activity: hierophantRank2 } });

        const name = "social strip mall Go into Bookworms → hierophant 2";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("is shown on a later rank up once its bond is at rank 1", () => {
        page.data.game.activities.complete(hierophantRank1);
        render(Activity, { props: { activity: hierophantRank2 } });

        const name = "hierophant strip mall Go into Bookworms → hierophant 2";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("is shown once its bond is at rank 1", () => {
        page.data.game.activities.complete(hierophantRank1);
        render(Activity, { props: { activity: goIntoBookworms } });

        const name = "hierophant strip mall Go into Bookworms";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("is shown before rank 1 with all Social Bonds shown", () => {
        page.data.game.settings.spoilers.shouldShowAllSocial = true;
        render(Activity, { props: { activity: goIntoBookworms } });

        const name = "hierophant strip mall Go into Bookworms";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });
});

describe("an activity's checkbox", () => {
    const activity = fixture.buyTakoyaki;
    const name = "strip mall octopia Buy Weird Takoyaki";

    test("is checked once the activity is completed", () => {
        const { activities } = page.data.game;

        activities.complete(activity);
        render(Activity, { props: { activity }, context });

        expect(screen.getByRole("checkbox", { name }).checked).toBe(true);
    });

    test("completes the activity when it's checked", async () => {
        const { activities } = page.data.game;

        render(Activity, { props: { activity }, context });
        await fireEvent.click(screen.getByRole("checkbox", { name }));

        expect(activities.isCompleted(activity)).toBe(true);
    });

    test("leaves the activity incomplete when it's cleared", async () => {
        const { activities } = page.data.game;

        activities.complete(activity);
        render(Activity, { props: { activity }, context });
        await fireEvent.click(screen.getByRole("checkbox", { name }));

        expect(activities.isCompleted(activity)).toBe(false);
    });
});

describe("an activity's answers", () => {
    test("are grouped under its words for a screen reader", () => {
        const activity = fixture.multiAnswerActivity;
        render(Activity, { props: { activity } });

        const name = `Answers for ${activity.text}`;

        expect(screen.getAllByRole("group", { name })).toHaveLength(1);
    });

    test("are each a checkbox named by its words", () => {
        const activity = fixture.multiAnswerActivity;
        render(Activity, { props: { activity } });

        expect(screen.getAllByRole("checkbox", { name: "1" })).toHaveLength(2);
    });

    test("in branches show each branch's answers under one heading", () => {
        const activity = fixture.practiceWithTeammate;
        render(Activity, { props: { activity } });

        const answers = screen.getByText("Answers").parentElement;
        const branches = [...answers.querySelectorAll("branch")];
        const listAnswers = (b) => [...b.children].map((e) => e.textContent);

        expect(branches.map(listAnswers)).toEqual([
            ["1", "Any"],
            ["2", "1", "Any"],
        ]);
    });

    test('in branches say "or" between one branch and the next', () => {
        const activity = fixture.practiceWithTeammate;
        render(Activity, { props: { activity } });

        const answers = screen.getByText("Answers").parentElement;
        const [first, second] = answers.querySelectorAll("branch");
        const or = within(answers).getByText("or");

        expect(first.nextElementSibling).toBe(or);
        expect(or.nextElementSibling).toBe(second);
    });

    test("can't sit beside the Personas its view draws", () => {
        const havePixie = { ...fixture.havePixie, answers: [2, 1] };
        const activity = new model.Compendium(havePixie);

        const renderActivity = () => {
            render(Activity, { props: { activity }, context });
        };

        expect(renderActivity).toThrow('"Personas" has answers and children');
    });
});

describe("a completed activity", () => {
    beforeEach(() => page.data.game.activities.complete(chariotRank1));

    test("shows its first row", () => {
        page.data.game.activities.complete(fixture.kazushi);
        render(Activity, { props: { activity: fixture.kazushi }, context });

        const name = "chariot Kazushi → chariot 3";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("hides its answers", () => {
        page.data.game.activities.complete(fixture.kazushi);
        render(Activity, { props: { activity: fixture.kazushi }, context });

        expect(screen.queryByText("Answers")).toBeNull();
    });

    test("hides its steps", () => {
        page.data.game.activities.complete(fixture.streetMusician);
        render(Activity, {
            props: { activity: fixture.streetMusician },
            context,
        });

        expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    });

    test("is marked completed as soon as it loads", () => {
        page.data.game.activities.complete(fixture.kazushi);
        render(Activity, { props: { activity: fixture.kazushi }, context });

        const name = "chariot Kazushi → chariot 3";

        expect(getActivity(name).matches(".completed")).toBe(true);
    });
});

describe("an activity completed on the Schedule", () => {
    const activity = fixture.kazushi;
    const name = "chariot Kazushi → chariot 3";

    const getCheckbox = () => screen.getByRole("checkbox", { name });

    beforeEach(() => page.data.game.activities.complete(chariotRank1));
    beforeEach(() => setLessMotion(true));
    beforeEach(() => vi.useFakeTimers());

    afterEach(() => vi.useRealTimers());
    afterEach(() => setLessMotion(false));

    test("isn't marked completed before the delay ends", async () => {
        render(Activity, { props: { activity }, context });

        await fireEvent.click(getCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY - 1);

        expect(getActivity(name).matches(".completed")).toBe(false);
    });

    test("is marked completed once the delay ends", async () => {
        render(Activity, { props: { activity }, context });

        await fireEvent.click(getCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY);

        expect(getActivity(name).matches(".completed")).toBe(true);
    });

    test("keeps its details until the delay ends", async () => {
        render(Activity, { props: { activity }, context });

        await fireEvent.click(getCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY - 1);

        expect(screen.getAllByText("Answers")).toHaveLength(1);

        await vi.advanceTimersByTimeAsync(1);

        expect(screen.queryByText("Answers")).toBeNull();
    });

    test("waits for the delay when its last Persona completes it", async () => {
        const props = { activity: fixture.havePixie };
        const getPersonas = () => getActivity("persona Personas");

        render(Activity, { props, context });

        await fireEvent.click(getPixieCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY - 1);

        expect(getPersonas().matches(".completed")).toBe(false);

        await vi.advanceTimersByTimeAsync(1);

        expect(getPersonas().matches(".completed")).toBe(true);
    });
});

describe("an answer's checkbox", () => {
    const activity = fixture.multiAnswerActivity;
    const [answer] = activity.answers;

    const getCheckboxes = () => screen.getAllByRole("checkbox", { name: "1" });

    test("is marked once the answer is given", () => {
        page.data.game.answers.give(answer);
        render(Activity, { props: { activity } });

        expect(getCheckboxes()[0].checked).toBe(true);
    });

    test("gives the answer when it's marked", async () => {
        render(Activity, { props: { activity } });
        await fireEvent.click(getCheckboxes()[0]);

        expect(page.data.game.answers.isGiven(answer)).toBe(true);
    });

    test("leaves the next answer with the same words unmarked", async () => {
        render(Activity, { props: { activity } });
        await fireEvent.click(getCheckboxes()[0]);

        expect(getCheckboxes()[1].checked).toBe(false);
    });

    test("ungives the answer when it's cleared", async () => {
        page.data.game.answers.give(answer);
        render(Activity, { props: { activity } });
        await fireEvent.click(getCheckboxes()[0]);

        expect(page.data.game.answers.isGiven(answer)).toBe(false);
    });

    test("leaves the activity incomplete once every answer is given", async () => {
        render(Activity, { props: { activity } });

        for (const checkbox of getCheckboxes()) await fireEvent.click(checkbox);

        expect(page.data.game.isCompleted(activity)).toBe(false);
    });
});

describe("an activity's steps", () => {
    test("each have a checkbox named by their words, in order", () => {
        render(Activity, { props: { activity: fixture.streetMusician } });

        const checkbox = (name) => screen.getByRole("checkbox", { name });

        expect(screen.getAllByRole("checkbox")).toEqual([
            checkbox("social Street musician → magician 1"),
            checkbox("Listen by the fountain"),
            checkbox("Ask about the song"),
            checkbox("Bring a coffee"),
        ]);
    });
});

describe("a compendium activity", () => {
    test("has a checkbox named by its tag and words", () => {
        render(Activity, { props: { activity: fixture.havePixie }, context });

        const name = "persona Personas";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("has a checkbox for each Persona to have, by name and level", () => {
        render(Activity, { props: { activity: fixture.havePixie }, context });

        const name = "Pixie Lvl 2";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("has its checkbox checked once all its Personas are registered", () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie }, context });

        const name = "persona Personas";

        expect(screen.getByRole("checkbox", { name }).checked).toBe(true);
    });

    test("has a checkbox that can't be checked by hand", () => {
        render(Activity, { props: { activity: fixture.havePixie }, context });

        const name = "persona Personas";

        expect(screen.getByRole("checkbox", { name }).disabled).toBe(true);
    });
});

describe("a fusion activity", () => {
    const timeline = new Timeline([fixture.april21WithFusions]);
    const activity = timeline.activities.at(-1);

    const getJackFrostCheckbox = () =>
        screen.getByRole("checkbox", { name: "Jack Frost Lvl 8" });

    let showPopover;

    beforeEach(() => {
        page.data.timeline = timeline;
        page.data.game = buildGame([...personas.keys()]);
        context = filterContext(page.data.game);
    });

    beforeEach(() => {
        showPopover = vi.fn();
        HTMLElement.prototype.showPopover = showPopover;
    });

    afterEach(() => delete HTMLElement.prototype.showPopover);

    test("has a checkbox named by its tag and words", () => {
        render(Activity, { props: { activity }, context });

        const name = "fusion Personas to Fuse";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("has a checkbox for each Persona to fuse, by name and level", () => {
        render(Activity, { props: { activity }, context });

        const jackFrost = { name: "Jack Frost Lvl 8" };
        const omoikane = { name: "Omoikane Lvl 7" };

        expect(screen.getAllByRole("checkbox", jackFrost)).toHaveLength(1);
        expect(screen.getAllByRole("checkbox", omoikane)).toHaveLength(1);
    });

    test("can't register a Persona without its ingredients", async () => {
        const { compendium } = page.data.game;

        render(Activity, { props: { activity }, context });
        await fireEvent.click(getJackFrostCheckbox());

        expect(compendium.has(personas.get("Jack Frost"))).toBe(false);
    });

    test("can register a Persona whose ingredients are registered", async () => {
        const { compendium } = page.data.game;

        compendium.register(personas.get("Pixie"));
        compendium.register(personas.get("Omoikane"));
        render(Activity, { props: { activity }, context });
        await fireEvent.click(getJackFrostCheckbox());

        expect(compendium.has(personas.get("Jack Frost"))).toBe(true);
    });

    test("keeps a registered Persona checked without its ingredients", () => {
        page.data.game.settings.shouldShowCompleted = true;
        page.data.game.compendium.register(personas.get("Jack Frost"));

        render(Activity, { props: { activity }, context });

        expect(getJackFrostCheckbox().checked).toBe(true);
        expect(getJackFrostCheckbox().getAttribute("aria-disabled")).toBe(
            "false",
        );
    });

    test("shows a Persona's ingredients when it can't register it", async () => {
        render(Activity, { props: { activity }, context });
        await fireEvent.click(getJackFrostCheckbox());

        const ingredients = getIngredients("Jack Frost");

        expect(showPopover.mock.contexts).toEqual([ingredients]);
    });

    test("has no ingredients to show for a Persona it can register", () => {
        const { compendium } = page.data.game;

        compendium.register(personas.get("Pixie"));
        compendium.register(personas.get("Omoikane"));
        render(Activity, { props: { activity }, context });

        const name = "Jack Frost";

        expect(screen.queryByRole("dialog", { name })).toBeNull();
    });
});

describe("the ingredients of a Persona to fuse", () => {
    const { date } = fixture.raw.april21;
    const haveOmoikaneAndSilky = { personas: ["Omoikane", "Silky"] };
    const darkHour = [haveOmoikaneAndSilky, fixture.raw.fuseOmoikane];

    const timeline = Timeline.fromYAML([{ date, dark_hour: darkHour }]);
    const activity = timeline.activities.at(-1);

    beforeEach(() => {
        page.data.timeline = timeline;
        page.data.game = buildGame([...personas.keys()]);
        context = filterContext(page.data.game);
    });

    test("are its suggested recipes, led by the Personas activity before", () => {
        render(Activity, { props: { activity }, context });

        const pairs = getIngredients("Jack Frost").querySelectorAll("pair");
        const listNames = (pair) =>
            [...pair.querySelectorAll("a")].map((a) => a.textContent);

        expect([...pairs].map(listNames)).toEqual([
            ["Omoikane", "Silky"],
            ["Pixie", "Omoikane"],
            ["Nekomata", "Jack-o'-Lantern"],
        ]);
    });

    test("are headed by a link to the Persona's page", () => {
        render(Activity, { props: { activity }, context });

        const header = getIngredients("Jack Frost").querySelector("header");
        const link = within(header).getByRole("link", { name: "Jack Frost" });

        expect(link.getAttribute("href")).toBe("#/personas/Jack Frost");
    });

    test("say so when no unlocked Personas make it yet", () => {
        page.data.game = buildGame(["Jack Frost", "Omoikane"]);
        render(Activity, { props: { activity }, context });

        const none = "No recipe yet with the Personas you've unlocked";
        const ingredients = within(getIngredients("Jack Frost"));

        expect(ingredients.getAllByText(none)).toHaveLength(1);
    });
});

describe("a Persona on an activity", () => {
    test("links to its page", () => {
        render(Activity, { props: { activity: fixture.havePixie }, context });

        const pixie = screen.getByRole("link", { name: "Pixie" });

        expect(pixie.getAttribute("href")).toBe("#/personas/Pixie");
    });
});

describe("a Persona's card on an activity", () => {
    test("has no button", () => {
        render(Activity, { props: { activity: fixture.havePixie }, context });

        expect(screen.queryByRole("button", { hidden: true })).toBeNull();
    });

    test("registers the Persona through its checkbox when pressed", async () => {
        render(Activity, { props: { activity: fixture.havePixie }, context });

        await fireEvent.click(screen.getByTitle("Not registered"));

        expect(getPixieCheckbox().checked).toBe(true);
        expect(page.data.game.compendium.has(pixie)).toBe(true);
    });
});

describe("a Persona's checkbox", () => {
    test("is checked once the Persona is registered", () => {
        page.data.game.settings.shouldShowCompleted = true;
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie }, context });

        const checkbox = getPixieCheckbox();

        expect(checkbox.checked).toBe(true);
    });

    test("registers the Persona when it's checked", async () => {
        render(Activity, { props: { activity: fixture.havePixie }, context });

        const checkbox = getPixieCheckbox();

        await fireEvent.click(checkbox);

        expect(page.data.game.compendium.has(pixie)).toBe(true);
    });

    test("keeps its activity on the Schedule when it's checked", async () => {
        const completedFilter = context.get(CompletedFilter.key);

        render(Activity, { props: { activity: fixture.havePixie }, context });
        await fireEvent.click(getPixieCheckbox());

        expect(completedFilter.shouldShow(fixture.havePixie)).toBe(true);
    });

    test("unregisters the Persona when it's cleared", async () => {
        page.data.game.settings.shouldShowCompleted = true;
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie }, context });

        const checkbox = getPixieCheckbox();

        await fireEvent.click(checkbox);

        expect(page.data.game.compendium.has(pixie)).toBe(false);
    });

    test("is checked on every activity that names its Persona", async () => {
        render(Activity, { props: { activity: fixture.havePixie }, context });
        render(Activity, { props: { activity: fixture.havePixie }, context });

        const checkboxes = screen.getAllByRole("checkbox", {
            name: "Pixie Lvl 2",
        });

        expect(checkboxes).toHaveLength(2);

        await fireEvent.click(checkboxes[0]);

        expect(checkboxes[1].checked).toBe(true);
    });
});

describe("the Personas on an activity, with completed hidden", () => {
    const activity = fixture.havePixieAndNekomata;

    beforeEach(() => setLessMotion(true));
    beforeEach(() => vi.useFakeTimers());

    afterEach(() => vi.useRealTimers());
    afterEach(() => setLessMotion(false));

    test("leave out the registered ones", () => {
        page.data.game.compendium.register(pixie);
        render(Activity, { props: { activity }, context });

        expect(listNames()).toEqual(["Nekomata"]);
    });

    test("leave them out again on pressing Hide completed", async () => {
        const showCompleted = { name: "Show completed (1)" };
        const hideCompleted = { name: "Hide completed" };

        page.data.game.compendium.register(pixie);
        render(Activity, { props: { activity }, context });

        await fireEvent.click(screen.getByRole("button", showCompleted));
        await fireEvent.click(screen.getByRole("button", hideCompleted));
        await vi.runAllTimersAsync();

        expect(listNames()).toEqual(["Nekomata"]);
    });

    test("stay in place until the delay after a check ends", async () => {
        render(Activity, { props: { activity }, context });

        await fireEvent.click(getPixieCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY - 1);

        expect(listNames()).toEqual(["Pixie", "Nekomata"]);
    });

    test("lose a checked one once the delay ends", async () => {
        render(Activity, { props: { activity }, context });

        await fireEvent.click(getPixieCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY);

        expect(listNames()).toEqual(["Nekomata"]);
    });

    test("stay in place when a check is undone in time", async () => {
        render(Activity, { props: { activity }, context });

        await fireEvent.click(getPixieCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY / 2);
        await fireEvent.click(getPixieCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY);

        expect(listNames()).toEqual(["Pixie", "Nekomata"]);
    });

    test("stay in place a whole delay after a second check", async () => {
        render(Activity, { props: { activity }, context });

        await fireEvent.click(getPixieCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY - 1);
        await fireEvent.click(getNekomataCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY - 1);

        expect(listNames()).toEqual(["Pixie", "Nekomata"]);
    });

    test("lose both checked ones once the delay ends", async () => {
        render(Activity, { props: { activity }, context });

        await fireEvent.click(getPixieCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY - 1);
        await fireEvent.click(getNekomataCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY);

        expect(listNames()).toEqual([]);
    });
});

describe("an activity's own Show completed", () => {
    const activity = fixture.havePixieAndNekomata;
    const showCompleted = { name: "Show completed (1)" };
    const hideCompleted = { name: "Hide completed" };

    test("is offered while it leaves out a registered Persona", () => {
        page.data.game.compendium.register(pixie);
        render(Activity, { props: { activity }, context });

        expect(screen.getAllByRole("button", showCompleted)).toHaveLength(1);
    });

    test("is offered on a fusion activity too", () => {
        page.data.game.compendium.register(personas.get("Omoikane"));
        page.data.timeline = new Timeline([fixture.april21WithFusions]);

        const fusions = fixture.april21WithFusions.activities.at(-1);

        render(Activity, { props: { activity: fusions }, context });

        expect(screen.getAllByRole("button", showCompleted)).toHaveLength(1);
    });

    test("isn't offered while it leaves none out", () => {
        render(Activity, { props: { activity }, context });

        expect(screen.queryByRole("button")).toBeNull();
    });

    test("isn't offered while Settings shows completed activities", () => {
        page.data.game.settings.shouldShowCompleted = true;
        page.data.game.compendium.register(pixie);
        render(Activity, { props: { activity }, context });

        expect(screen.queryByRole("button")).toBeNull();
    });

    test("shows the registered Personas last", async () => {
        page.data.game.compendium.register(pixie);
        render(Activity, { props: { activity }, context });

        await fireEvent.click(screen.getByRole("button", showCompleted));

        expect(listNames()).toEqual(["Nekomata", "Pixie"]);
    });

    test("reads Hide completed while it shows them", async () => {
        page.data.game.compendium.register(pixie);
        render(Activity, { props: { activity }, context });

        await fireEvent.click(screen.getByRole("button", showCompleted));

        expect(screen.getAllByRole("button", hideCompleted)).toHaveLength(1);
    });
});

describe("an activity showing its completed Personas", () => {
    const showCompleted = { name: "Show completed (1)" };

    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    test("moves a checked one last once the delay ends", async () => {
        const names = ["Pixie", "Nekomata", "Omoikane"];
        const [activity] = fixture.createDay({ personas: names }).activities;

        page.data.game.compendium.register(personas.get("Omoikane"));
        render(Activity, { props: { activity }, context });
        await fireEvent.click(screen.getByRole("button", showCompleted));

        await fireEvent.click(getPixieCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY - 1);
        expect(listNames()).toEqual(["Pixie", "Nekomata", "Omoikane"]);

        await vi.advanceTimersByTimeAsync(1);
        expect(listNames()).toEqual(["Nekomata", "Pixie", "Omoikane"]);
    });

    test("loses its button once its only one is cleared", async () => {
        const activity = fixture.havePixieAndNekomata;

        page.data.game.compendium.register(pixie);
        render(Activity, { props: { activity }, context });
        await fireEvent.click(screen.getByRole("button", showCompleted));

        await fireEvent.click(getPixieCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY - 1);
        expect(listNames()).toEqual(["Nekomata", "Pixie"]);

        await vi.advanceTimersByTimeAsync(1);
        expect(screen.queryByRole("button")).toBeNull();
    });
});

describe("the Personas on an activity, with completed shown", () => {
    const activity = fixture.havePixieAndNekomata;

    beforeEach(() => (page.data.game.settings.shouldShowCompleted = true));

    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    test("are in the activity's order", () => {
        render(Activity, { props: { activity }, context });

        expect(listNames()).toEqual(["Pixie", "Nekomata"]);
    });

    test("have the registered ones last", () => {
        page.data.game.compendium.register(pixie);
        render(Activity, { props: { activity }, context });

        expect(listNames()).toEqual(["Nekomata", "Pixie"]);
    });

    test("stay in place until the delay after a check ends", async () => {
        render(Activity, { props: { activity }, context });

        await fireEvent.click(getPixieCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY - 1);

        expect(listNames()).toEqual(["Pixie", "Nekomata"]);
    });

    test("move a checked one last once the delay ends", async () => {
        render(Activity, { props: { activity }, context });

        await fireEvent.click(getPixieCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY);

        expect(listNames()).toEqual(["Nekomata", "Pixie"]);
    });

    test("stay in place when a check is undone in time", async () => {
        render(Activity, { props: { activity }, context });

        await fireEvent.click(getPixieCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY / 2);
        await fireEvent.click(getPixieCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY);

        expect(listNames()).toEqual(["Pixie", "Nekomata"]);
    });

    test("stay in place until the delay after a clear ends", async () => {
        page.data.game.compendium.register(pixie);
        render(Activity, { props: { activity }, context });

        await fireEvent.click(getPixieCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY - 1);

        expect(listNames()).toEqual(["Nekomata", "Pixie"]);
    });

    test("move a cleared one back once the delay ends", async () => {
        page.data.game.compendium.register(pixie);
        render(Activity, { props: { activity }, context });

        await fireEvent.click(getPixieCheckbox());
        await vi.advanceTimersByTimeAsync(COMPLETED_DELAY);

        expect(listNames()).toEqual(["Pixie", "Nekomata"]);
    });
});
