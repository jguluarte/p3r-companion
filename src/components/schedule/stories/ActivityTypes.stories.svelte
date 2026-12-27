<script module>
    import jsyaml from "js-yaml";
    import scheduleYaml from "@data/schedule.yaml?raw";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
    import { Day, Timeline } from "@js/schedule/timeline.js";
    import { raw } from "@js/schedule/test/fixtures.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

    import Month from "../Month.svelte";

    const { Story } = defineMeta({
        title: "Schedule/ActivityTypes",
        ...defaultView(),
    });

    const date = new Date("2009-04-21");

    const dayWith = (...evening) => Day.fromYAML({ date, evening });

    const everyPersona = Persona.everyFromYAML(personasYaml);
    const byName = new Map(everyPersona.map((p) => [p.name, p]));

    const haveTen = {
        personas: everyPersona
            .filter((p) => Object.keys(p.prerequisites).length === 0)
            .toSorted((a, b) => a.level - b.level)
            .slice(0, 10)
            .map((p) => p.name),
    };

    const edges = dayWith(
        raw.stayAwake,
        raw.buyTakoyaki,
        raw.storyBattle,
        raw.goIntoBookworms,
    );
    const darkHour = dayWith(raw.reachFloor, raw.reachLevel);
    const rankUps = dayWith(raw.wildDuckBurger, raw.kazushi);
    const bondDayRankup = dayWith(raw.foolRank1);
    const bondDay = dayWith(raw.foolStory, raw.goIntoBookworms);
    const personas = dayWith(raw.havePixie);
    const fusion = dayWith(raw.fuseOmoikane);
    const registering = dayWith(haveTen, raw.fuseOmoikane);
    const answers = dayWith(raw.kazushi, raw.practiceWithTeammate);
    const job = dayWith(raw.washDishes);
    const requests = dayWith(raw.findKey, raw.readRequests);
    const linkedEpisode = dayWith(raw.junpei);
    const steps = dayWith(raw.streetMusician);

    const isFusionLine = (line) => "fusions" in line;
    const hasFusionAtNight = ({ dark_hour }) => dark_hour?.some(isFusionLine);

    const firstFusionDay = jsyaml.load(scheduleYaml).find(hasFusionAtNight);
    const firstFusionNight = Day.fromYAML({
        date: firstFusionDay.date,
        dark_hour: firstFusionDay.dark_hour,
    });

    const checkOffFirst = (main) => main.querySelector("input").checked = true;

    const showFirstIngredients = (main) =>
        main.querySelector('input[aria-disabled="true"]').click();

    const pixieRegistered = { persona: ["Pixie"] };
    const pixieShown = { ...pixieRegistered, show_completed: true };
    const ingredientsRegistered = { persona: ["Pixie", "Omoikane"] };

    const acquired = (save) => {
        const saveFile = new SaveFile({ save });
        const game = new Game({ saveFile, schedule: registering.activities });
        const timeline = new Timeline([registering]);
        const page = { data: { game, timeline, personas: byName } };

        return { sveltekit_experimental: { state: { page } } };
    };

    const onFuseLine = ({ save, day = fusion } = {}) => {
        const timeline = new Timeline([day]);
        const page = { data: { timeline, personas: byName } };

        return { save, sveltekit_experimental: { state: { page } } };
    };

    async function loadGame({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const saveFile = new SaveFile({ save: parameters.save });
        const arcanaChart = await loadArcanaChartFromYAML();

        data.game = new Game({
            personas: everyPersona,
            arcanaChart,
            schedule: data.timeline.activities,
            saveFile,
        });
    }
</script>

<Story name="Plain, stat, story and Social Link" asChild>
    <main>
        <Month days={[edges]} />
    </main>
</Story>

<Story name="One line completed" asChild>
    <main {@attach checkOffFirst}>
        <Month days={[darkHour]} />
    </main>
</Story>

<Story name="Rank up" asChild>
    <main>
        <Month days={[rankUps]} />
    </main>
</Story>

<Story name="Bond rank up" asChild>
    <main>
        <Month days={[bondDayRankup]} />
    </main>
</Story>

<Story name="Bonds on a plain day" asChild>
    <main>
        <Month days={[bondDay]} />
    </main>
</Story>

<Story name="Personas" asChild>
    <main>
        <Month days={[personas]} />
    </main>
</Story>

<Story
    name="Fusion"
    parameters={onFuseLine()}
    beforeEach={loadGame}
    asChild
>
    <main>
        <Month days={[fusion]} />
    </main>
</Story>

<Story
    name="Fusion with a Persona's ingredients shown"
    parameters={onFuseLine({ day: firstFusionNight })}
    beforeEach={loadGame}
>
    <main {@attach showFirstIngredients}>
        <Month days={[firstFusionNight]} />
    </main>
</Story>

<Story
    name="Fusion with its ingredients registered"
    parameters={onFuseLine({ save: ingredientsRegistered })}
    beforeEach={loadGame}
    asChild
>
    <main>
        <Month days={[fusion]} />
    </main>
</Story>

<Story name="Answers" asChild>
    <main>
        <Month days={[answers]} />
    </main>
</Story>

<Story name="Part-time job" asChild>
    <main>
        <Month days={[job]} />
    </main>
</Story>

<Story name="Requests" asChild>
    <main>
        <Month days={[requests]} />
    </main>
</Story>

<Story name="Linked Episode" asChild>
    <main>
        <Month days={[linkedEpisode]} />
    </main>
</Story>

<Story name="Steps" asChild>
    <main>
        <Month days={[steps]} />
    </main>
</Story>

<Story
    name="Acquired Personas, settings.shouldShowCompleted = true"
    parameters={acquired(pixieShown)}
    asChild
>
    <main>
        <Month days={[registering]} />
    </main>
</Story>

<Story
    name="Acquired Personas hidden"
    parameters={acquired(pixieRegistered)}
    asChild
>
    <main>
        <Month days={[registering]} />
    </main>
</Story>
