<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView, defaultViewport } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { NormalFusion } from "@js/fusion/fusion.js";
    import * as fixture from "@js/persona/test/fixtures.js";
    import { april21 } from "@js/schedule/test/fixtures.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

    import Header from "../../Header.svelte";
    import PersonaDetail from "../PersonaDetail.svelte";

    const personas = [
        fixture.pixie,
        fixture.silky,
        fixture.omoikane,
        fixture.jackFrost,
    ];

    const registered = [fixture.pixie.name, fixture.omoikane.name];

    const save = { persona: registered };
    const game = new Game({ save, schedule: april21.activities });

    export const page = { route: { id: "/personas/[name]" }, data: { game } };
    export { onItsPage, loadNormalFusion };

    async function loadNormalFusion({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const chart = await loadArcanaChartFromYAML();

        data.normalFusion = new NormalFusion(chart, personas);
    }

    const { Story } = defineMeta({
        title: "Personas/PersonaDetail",
        excludeStories: ["page", "onItsPage", "loadNormalFusion"],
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
