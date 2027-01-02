<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView } from "@viewport";
    import { Persona } from "@js/persona/persona.js";
    import * as fixture from "@js/persona/test/fixtures.js";

    import Moveset from "../Moveset.svelte";

    const { Story } = defineMeta({
        title: "personas/detail/moveset",
        component: Moveset,
        render: renderMoveset,
        ...defaultView(),
    });

    const everyType = Persona.fromYAML({
        ...fixture.raw.jackFrost,
        moveset: {
            innate: ["Power Slash", "Sonic Punch", "Single Shot"],
            5: ["Agi", "Bufu", "Zio", "Garu"],
            10: ["Kouha", "Eiha", "Life Drain"],
            15: ["Pulinpa", "Dia", "Tarukaja", "Ice Boost"],
        },
    });
</script>

{#snippet renderMoveset(args)}
    <main>
        <persona data-arcana={args.persona.arcana}>
            <battle>
                <Moveset {...args} />
            </battle>
        </persona>
    </main>
{/snippet}

<Story
    name="Ice, ailment, strike and passive"
    args={{ persona: fixture.jackFrost }}
/>
<Story name="All types" args={{ persona: everyType }} />
