<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Game } from "@js/core/game.svelte.js";
    import { all as allViewports } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";

    import FusionRecipes from "../FusionRecipes.svelte";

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

    const game = new Game(personas, { persona: registered });
    const page = { data: { game } };

    const on = (screen) => ({ viewport: { value: screen } });

    const { Story } = defineMeta({
        title: "Personas/FusionRecipes",
        component: FusionRecipes,
        render: inPersona,
        args: { persona: fixture.jackFrost },
        parameters: {
            sveltekit_experimental: { state: { page } },
            viewport: { options: allViewports },
        },
    });
</script>

{#snippet inPersona(args)}
    <main>
        <persona data-arcana={args.persona.arcana.name}>
            <FusionRecipes {...args} />
        </persona>
    </main>
{/snippet}

<Story name="Tabs, on an iPhone" globals={on("iPhone")} />

<Story name="Side by side, on an iPad upright" globals={on("iPadPortrait")} />

<Story
    name="A special fusion, on an iPhone"
    args={specialFusion}
    globals={on("iPhone")}
/>

<Story
    name="A special fusion, on an iPad upright"
    args={specialFusion}
    globals={on("iPadPortrait")}
/>
