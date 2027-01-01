<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

    import Fusions from "../fusions/Fusions.svelte";
    import { prepareGame } from "@components/stories/game.js";
    import { viewportFor } from "@components/stories/test-case.js";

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
        fixture.kingFrost.name,
        fixture.blackFrost.name,
        fixture.jackOLantern.name,
    ];

    const atLevel1 = { save: { player_level: 1, persona: [] } };
    const atLevel7 = { save: { player_level: 7, persona: [] } };
    const atLevel8 = { save: { player_level: 8, persona: [] } };
    const pixie = { persona: fixture.pixie };
    const blackFrost = { persona: fixture.blackFrost };

    const arcanaChart = await loadArcanaChartFromYAML();
    const prepareRecipes = prepareGame({ personas, arcanaChart });

    export { blackFrost, arcanaChart, renderFusions, prepareRecipes };

    const { Story } = defineMeta({
        title: "personas/detail/fusions",
        component: Fusions,
        render: renderFusions,
        beforeEach: prepareRecipes,
        args: { persona: fixture.jackFrost, role: "tabpanel" },
        ...defaultView({ save: { persona: registered } }),
    });
</script>

{#snippet renderFusions(args)}
    <main>
        <persona data-arcana={args.persona.arcana}>
            <Fusions {...args} />
        </persona>
    </main>
{/snippet}

<Story name="Default" />

<Story name="player.level = 8;" parameters={atLevel8} />

<Story
    name="!game.canFuseWith(jackFrost);"
    parameters={atLevel7}
    globals={viewportFor("ipad11p")}
/>

<Story name="!game.hasFormula(pixie);" args={pixie} />

<Story
    name="!game.hasFormula(pixie); !game.canFuseWith(pixie);"
    args={pixie}
    parameters={atLevel1}
/>

<Story name="Special fusion" args={blackFrost} />
