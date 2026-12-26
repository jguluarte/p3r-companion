<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Day } from "@js/schedule/timeline.js";
    import { NormalFusion } from "@js/fusion/fusion.js";
    import { raw } from "@js/schedule/test/fixtures.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

    import Month from "../schedule/Month.svelte";

    async function loadNormalFusion({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const chart = await loadArcanaChartFromYAML();
        const fusable = [...data.personas.values()].filter((p) => !p.isDLC);

        data.normalFusion = new NormalFusion(chart, fusable);
    }

    const { Story } = defineMeta({
        title: "Activity types",
        beforeEach: loadNormalFusion,
        ...defaultView(),
    });

    const date = new Date("2009-04-21");

    const dayWith = (...evening) => Day.fromYAML({ date, evening });

    const edges = dayWith(
        raw.stayAwake,
        raw.buyTakoyaki,
        raw.storyBattle,
        raw.goIntoBookworms,
    );
    const darkHour = dayWith(raw.reachFloor, raw.reachLevel);
    const rankUps = dayWith(raw.wildDuckBurger, raw.kazushi);
    const personas = dayWith(raw.havePixie);
    const fusion = dayWith(raw.fuseOmoikane);
    const registering = dayWith(raw.havePixieAndNekomata, raw.fuseOmoikane);
    const answers = dayWith(raw.kazushi, raw.practiceWithTeammate);
    const job = dayWith(raw.washDishes);
    const requests = dayWith(raw.findKey, raw.readRequests);
    const linkedEpisode = dayWith(raw.junpei);
    const steps = dayWith(raw.streetMusician);

    const checkOffFirst = (main) => main.querySelector("input").checked = true;

    const pixieRegistered = { persona: ["Pixie"] };
    const pixieShown = { ...pixieRegistered, show_completed: true };
    const ingredientsRegistered = { persona: ["Pixie", "Omoikane"] };

    const acquired = (save) => {
        const saveFile = new SaveFile({ save });
        const game = new Game({ saveFile, schedule: registering.activities });
        const page = { data: { game, personas: fixture.personas } };

        return { sveltekit_experimental: { state: { page } } };
    };
</script>

<Story name="Edges" asChild>
    <main>
        <Month days={[edges]} />
    </main>
</Story>

<Story name="Checked off" asChild>
    <main {@attach checkOffFirst}>
        <Month days={[darkHour]} />
    </main>
</Story>

<Story name="Rank up" asChild>
    <main>
        <Month days={[rankUps]} />
    </main>
</Story>

<Story name="Personas" asChild>
    <main>
        <Month days={[personas]} />
    </main>
</Story>

<Story name="Fusion" asChild>
    <main>
        <Month days={[fusion]} />
    </main>
</Story>

<Story
    name="Fusion with its ingredients registered"
    parameters={acquired(ingredientsRegistered)}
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

<Story name="Acquired Personas shown" parameters={acquired(pixieShown)} asChild>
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
