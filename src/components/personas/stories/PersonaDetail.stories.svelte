<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView, defaultViewport } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";
    import * as schedule from "@js/schedule/test/fixtures.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

    import Header from "../../Header.svelte";
    import PersonaDetail from "../PersonaDetail.svelte";

    const fusable = ["Pixie", "Silky", "Omoikane", "Jack Frost"];

    const { raw, april21, reachLevel, stayAwake } = schedule;

    const registered = [fixture.pixie.name, fixture.omoikane.name];
    const completed = [reachLevel.id];

    const save = { persona: registered, log: completed };
    const saveFile = new SaveFile({ save });
    const timeline = schedule.timelineOf(raw.reachLevel, raw.stayAwake);

    const jackFrostWithPrerequisites = Persona.fromYAML({
        ...fixture.raw.jackFrost,
        prerequisite: {
            activity: [reachLevel.id, stayAwake.id],
            bonds: { fool: 2 },
        },
    });

    const header = $state({ height: 0 });

    const rawPixie = fixture.raw.pixie;
    const pixieOf = (arcana) => Persona.fromYAML({ ...rawPixie, arcana });

    export const personaPage = {
        route: { id: "/personas/[name]" },
        data: { timeline },
    };
    export { onItsPage, onPage, loadGame, jackFrostWithPrerequisites };

    async function loadGame({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const arcanaChart = await loadArcanaChartFromYAML();
        const personas = fusable.map((name) => data.personas.get(name));

        data.game = new Game({
            personas,
            arcanaChart,
            schedule: april21.activities,
            saveFile,
        });
    }

    const { Story } = defineMeta({
        title: "Personas/PersonaDetail",
        excludeStories: [
            "personaPage",
            "onItsPage",
            "onPage",
            "loadGame",
            "jackFrostWithPrerequisites",
        ],
        component: PersonaDetail,
        render: onItsPage,
        beforeEach: loadGame,
        args: { name: "Jack Frost" },
        ...defaultView({
            sveltekit_experimental: { state: { page: personaPage } },
        }),
    });
</script>

{#snippet onItsPage(args)}
    {@render onPage(page.data.personas.get(args.name))}
{/snippet}

{#snippet onPage(persona)}
    <Header
        game={page.data.game}
        showActiveSchedule={() => {}}
        bind:height={header.height}
    />

    <main style:--header-height="{header.height}px">
        <PersonaDetail {persona} />
    </main>
{/snippet}

<Story name="Default" decorators={[defaultViewport]} />

<Story name="Unmet prerequisites" decorators={[defaultViewport]} asChild>
    {@render onPage(jackFrostWithPrerequisites)}
</Story>

<Story name="Every Arcana" decorators={[defaultViewport]} asChild>
    <Header
        game={page.data.game}
        showActiveSchedule={() => {}}
        bind:height={header.height}
    />

    <main style:--header-height="{header.height}px">
        {#each page.data.arcana.keys() as arcana (arcana)}
            <PersonaDetail persona={pixieOf(arcana)} />
        {/each}
    </main>
</Story>
