<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { NormalFusion } from "@js/fusion/fusion.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

    import Fusions from "../fusions/Fusions.svelte";

    const personas = [
        fixture.pixie,
        fixture.nekomata,
        fixture.silky,
        fixture.omoikane,
        fixture.forneus,
        fixture.jackFrost,
        fixture.jackOLantern,
        fixture.kingFrost,
        fixture.blackFrost,
    ];

    const registered = [
        fixture.pixie.name,
        fixture.omoikane.name,
        fixture.jackFrost.name,
    ];

    const specialFusion = { persona: fixture.blackFrost };

    const save = { persona: registered };
    const saveFile = new SaveFile({ save });
    const game = new Game({ saveFile });
    const page = { data: { game, personas: fixture.personas } };

    async function loadNormalFusion({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const chart = await loadArcanaChartFromYAML();

        data.normalFusion = new NormalFusion(chart, personas);
    }

    const { Story } = defineMeta({
        title: "Personas/Fusions",
        component: Fusions,
        render: inPersona,
        beforeEach: loadNormalFusion,
        args: { persona: fixture.jackFrost },
        ...defaultView({ sveltekit_experimental: { state: { page } } }),
    });
</script>

{#snippet inPersona(args)}
    <main>
        <persona data-arcana={args.persona.arcana}>
            <Fusions {...args} />
        </persona>
    </main>
{/snippet}

<Story name="Default" />

<Story name="A special fusion" args={specialFusion} />
