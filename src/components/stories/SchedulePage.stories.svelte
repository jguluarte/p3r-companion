<script module>
    import jsyaml from "js-yaml";
    import scheduleYaml from "@data/schedule.yaml?raw";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { ARCANA } from "@constants";
    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
    import { Timeline } from "@js/schedule/timeline.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import { personas } from "@js/persona/test/fixtures.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";
    import {
        april22,
        april28,
        april21WithFusions,
    } from "@js/schedule/test/fixtures.js";

    import Header from "../Header.svelte";
    import SchedulePage from "../../routes/+page.svelte";

    const fixtureDays = {
        timeline: new Timeline([april21WithFusions, april22, april28]),
        personas,
    };

    const { days } = Timeline.fromYAML(jsyaml.load(scheduleYaml));
    const everyPersona = Persona.everyFromYAML(personasYaml);

    const earliestDays = {
        timeline: new Timeline(days.slice(0, 5)),
        personas: new Map(everyPersona.map((p) => [p.name, p])),
    };

    const [stayAwake] = april21WithFusions.activities;
    const [karaokeSolo] = april22.activities;

    const gameHaving = ({ timeline }, completed, save) => {
        const saveFile = new SaveFile({ save });
        const game = new Game({ schedule: timeline.activities, saveFile });

        completed.forEach((line) => game.activities.complete(line));

        return game;
    };

    const onSchedule = (game, { timeline, personas }) => {
        const data = { game, timeline, personas };
        const schedulePage = { route: { id: "/" }, data };

        return { sveltekit_experimental: { state: { page: schedulePage } } };
    };

    const completed = [stayAwake, karaokeSolo];

    const shown = { show_completed: true };
    const pixieAndNekomata = { persona: ["Pixie", "Nekomata"] };
    const omoikane = { persona: ["Omoikane"] };

    const completedHidden = gameHaving(fixtureDays, completed);
    const completedShown = gameHaving(fixtureDays, completed, shown);
    const registered = gameHaving(fixtureDays, [], pixieAndNekomata);

    const { activities } = earliestDays.timeline;
    const isFoolRankUp = (a) => a.arcana === ARCANA.fool && a.hasRankUp;

    const storyEvent = activities.find(isFoolRankUp);
    const answersLine = activities.findLast(({ answers }) => answers);
    const personasLine = activities.find(({ personas }) => personas);
    const personasOnLine = { persona: personasLine.personas };

    const storyEventAhead = gameHaving(earliestDays, [storyEvent]);
    const answersAhead = gameHaving(earliestDays, [answersLine]);
    const registeredAhead = gameHaving(earliestDays, [], personasOnLine);

    async function loadGameWaitingOnPixie({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const saveFile = new SaveFile({ save: omoikane });
        const arcanaChart = await loadArcanaChartFromYAML();

        data.game = new Game({
            personas: [...personas.values()],
            arcanaChart,
            schedule: fixtureDays.timeline.activities,
            saveFile,
        });
    }

    const { Story } = defineMeta({
        title: "Schedule page",
        render: onItsPage,
        ...defaultView(),
    });

    async function showCurrentDayCompleted({ canvas, userEvent }) {
        const name = "Show completed (1)";

        await userEvent.click(canvas.getByRole("button", { name }));
    }
</script>

{#snippet onItsPage()}
    <Header game={page.data.game} showActiveSchedule={() => {}} />

    <main>
        <SchedulePage data={page.data} />
    </main>
{/snippet}

<Story
    name="Completed hidden"
    parameters={onSchedule(completedHidden, fixtureDays)}
/>

<Story
    name="Completed shown"
    parameters={onSchedule(completedShown, fixtureDays)}
/>

<Story
    name="Completed shown on the current day"
    parameters={onSchedule(completedHidden, fixtureDays)}
    play={showCurrentDayCompleted}
/>

<Story
    name="Completed by registering, hidden"
    parameters={onSchedule(registered, fixtureDays)}
/>

<Story
    name="Completed by registering, shown on the current day"
    parameters={onSchedule(registered, fixtureDays)}
    play={showCurrentDayCompleted}
/>

<Story
    name="A story event completed ahead"
    parameters={onSchedule(storyEventAhead, earliestDays)}
/>

<Story
    name="A line with answers completed ahead"
    parameters={onSchedule(answersAhead, earliestDays)}
/>

<Story
    name="Personas registered ahead"
    parameters={onSchedule(registeredAhead, earliestDays)}
/>

<Story
    name="A fusion waiting on one ingredient"
    parameters={onSchedule(null, fixtureDays)}
    beforeEach={loadGameWaitingOnPixie}
/>
