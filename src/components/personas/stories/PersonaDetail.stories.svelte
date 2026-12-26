<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView, defaultViewport } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
    import { NormalFusion } from "@js/fusion/fusion.js";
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
    const game = new Game({ schedule: april21.activities, saveFile });
    const timeline = schedule.timelineOf(raw.reachLevel, raw.stayAwake);

    const jackFrostWithPrerequisites = Persona.fromYAML({
        ...fixture.raw.jackFrost,
        prerequisite: {
            activity: [reachLevel.id, stayAwake.id],
            bonds: { fool: 2 },
        },
    });

    export const personaPage = {
        route: { id: "/personas/[name]" },
        data: { game, timeline },
    };
    export { onItsPage, onPage, loadNormalFusion, jackFrostWithPrerequisites };

    async function loadNormalFusion({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const chart = await loadArcanaChartFromYAML();
        const personas = fusable.map((name) => data.personas.get(name));

        data.normalFusion = new NormalFusion(chart, personas);
    }

    const { Story } = defineMeta({
        title: "Personas/PersonaDetail",
        excludeStories: [
            "personaPage",
            "onItsPage",
            "onPage",
            "loadNormalFusion",
            "jackFrostWithPrerequisites",
        ],
        component: PersonaDetail,
        render: onItsPage,
        beforeEach: loadNormalFusion,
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
    <Header {game} showActiveSchedule={() => {}} />

    <main>
        <PersonaDetail {persona} />
    </main>
{/snippet}

<Story name="Default" decorators={[defaultViewport]} />

<Story name="Unmet prerequisites" decorators={[defaultViewport]} asChild>
    {@render onPage(jackFrostWithPrerequisites)}
</Story>
