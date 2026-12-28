<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

    import Fusions from "../fusions/Fusions.svelte";
    import { loadGameWith } from "@components/stories/game.js";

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

    const arcanaChart = await loadArcanaChartFromYAML();

    const page = { data: {} };

    const { Story } = defineMeta({
        title: "personas/detail/fusions",
        component: Fusions,
        render: inPersona,
        beforeEach: loadGameWith({ personas, arcanaChart }),
        args: { persona: fixture.jackFrost, role: "tabpanel" },
        ...defaultView({
            save: { persona: registered },
            sveltekit_experimental: { state: { page } },
        }),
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

<Story name="Special fusion" args={specialFusion} />
