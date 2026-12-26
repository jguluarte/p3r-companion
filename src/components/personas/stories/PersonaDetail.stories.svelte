<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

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

    const personas = [
        fixture.pixie,
        fixture.silky,
        fixture.omoikane,
        fixture.jackFrost,
    ];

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

    export const page = {
        route: { id: "/personas/[name]" },
        data: { game, timeline },
    };
    export { onItsPage, loadNormalFusion, jackFrostWithPrerequisites };

    async function loadNormalFusion({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const chart = await loadArcanaChartFromYAML();

        data.normalFusion = new NormalFusion(chart, personas);
    }

    const { Story } = defineMeta({
        title: "Personas/PersonaDetail",
        excludeStories: [
            "page",
            "onItsPage",
            "loadNormalFusion",
            "jackFrostWithPrerequisites",
        ],
        component: PersonaDetail,
        render: onItsPage,
        beforeEach: loadNormalFusion,
        args: { persona: fixture.jackFrost },
        ...defaultView({ sveltekit_experimental: { state: { page } } }),
    });
</script>

{#snippet onItsPage(args)}
    <Header {game} showActiveSchedule={() => {}} />

    <main>
        <PersonaDetail {...args} />
    </main>
{/snippet}

<Story name="Default" decorators={[defaultViewport]} />

<Story
    name="Unmet prerequisites"
    args={{ persona: jackFrostWithPrerequisites }}
    decorators={[defaultViewport]}
/>
